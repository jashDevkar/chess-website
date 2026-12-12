# Deploying the Chess App to AWS EC2

How the chess game (React frontend + Node/Socket.IO game server) is deployed on one Linux machine
at **https://chess.jashdevkar.in**. Each step lists the commands we ran and **why** that step is needed.
Most of it applies to any "website + backend server on a remote machine" deployment.

---

## The big picture

```
                    Internet
                       │
          https://chess.jashdevkar.in
                       │  DNS A record → <ELASTIC_IP>
                       ▼
┌──────────────── AWS EC2 (Ubuntu) ─────────────────┐
│  Security group: only ports 22, 80, 443 are open  │
│                                                   │
│  Nginx (ports 80/443, HTTPS via Let's Encrypt)    │
│    ├── /            → static files in /var/www/chess (built frontend)
│    └── /socket.io/  → proxy to 127.0.0.1:8000     │
│                              │                    │
│  PM2 ──keeps alive──> Node game server (:8000)    │
│                       (only reachable from inside)│
└───────────────────────────────────────────────────┘
```

**Why this layout?**

- **One domain for both parts.** The page and the game server live on the same address, so the browser
  never makes cross-origin requests (no CORS problems), and one HTTPS certificate covers everything.
- **Nginx is the only public entry point.** It's fast at serving static files, handles HTTPS, and passes
  game traffic to Node. The Node server is never exposed directly to the internet.
- **One Node process.** Game rooms are kept in memory, so the server must run as a single process.
  Two processes would each have their own set of rooms, and players wouldn't find each other.

| Piece | Where it lives |
|---|---|
| Server (EC2) | Ubuntu, `t3.micro`, region `ap-southeast-2` (Sydney) |
| Public IP | `<ELASTIC_IP>` (see EC2 → Elastic IPs) |
| SSH key (on Mac) | `~/.ssh/chess-server.pem` |
| Code on server | `~/chess-website` (cloned from GitHub) |
| Built frontend | `/var/www/chess` |
| Nginx site config | `/etc/nginx/sites-available/chess` |
| Server env vars | `~/chess-website/server/.env` |
| Frontend env vars | `~/chess-website/frontend/.env.production` |
| DNS | BigRock → Manage DNS → A record `chess` |

---

## Step 1: Launch a server (EC2 instance)

**What:** In the AWS Console → EC2 → Launch instance:
- OS image: **Ubuntu Server LTS**
- Instance type: **t3.micro** (free-tier eligible)
- Key pair: created and downloaded as a `.pem` file
- Security group (the firewall) rules:

| Port | Purpose | Allowed from |
|---|---|---|
| 22 (SSH) | Logging in to the server | My IP only |
| 80 (HTTP) | Website, and certificate verification | Anywhere |
| 443 (HTTPS) | Website (secure) | Anywhere |

**Why:**
- You need a computer that's always on and reachable from the internet. EC2 rents you one.
- The **key pair** is how you log in. AWS turns off password login, and the `.pem` file is your private key.
  Lose it and you're locked out. Share it and anyone can log in.
- The **security group** blocks everything except what you open. SSH is limited to your IP so strangers
  can't even try to log in. Port 8000 (Node) is deliberately **not** opened, because traffic must go through Nginx.

---

## Step 2: Give it a fixed IP (Elastic IP)

**What:** EC2 → Elastic IPs → **Allocate** → **Actions → Associate** it with the instance.
That gave the server a fixed public IP (written as `<ELASTIC_IP>` in this doc), replacing its temporary IP.

**Why:** The default public IP is **temporary**: it changes every time the instance stops and starts.
The domain points at an IP, so if the IP changes, the site breaks. An Elastic IP stays the same until you release it.

> We did this *after* first pointing the domain at the temporary IP, which meant updating the DNS record
> and SSH-ing to the new IP. Lesson: **attach the Elastic IP before setting up DNS.**

---

## Step 3: Log in over SSH

```bash
mv ~/Desktop/chess-server.pem ~/.ssh/
chmod 400 ~/.ssh/chess-server.pem          # SSH refuses keys that others can read
ssh -i ~/.ssh/chess-server.pem ubuntu@<ELASTIC_IP>
```

**Why:** SSH gives you a terminal on the remote machine, and everything after this runs there.
`chmod 400` makes the key readable only by you, which SSH requires.

> The login prompt shows `ip-172-31-...`. That's the **private** IP, used inside AWS only.
> The public IP is the one in the console (or run `curl -s https://checkip.amazonaws.com`).

---

## Step 4: Install the software

```bash
sudo apt update && sudo apt upgrade -y

# Node.js (current LTS) from NodeSource, plus Nginx and git
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs nginx git

# PM2: process manager for Node
sudo npm install -g pm2
```

**Why:**
- `apt upgrade`: a fresh server image is often missing security patches.
- **Node.js** runs the game server and builds the frontend. Ubuntu's own Node package is often old,
  so NodeSource provides a current LTS release.
- **Nginx** is the web server and reverse proxy (see Step 7).
- **git** pulls your code from GitHub.
- **PM2** keeps the Node server running (see Step 6).

---

## Step 5: Get the code onto the server (deploy key)

The repo is private, and GitHub doesn't accept account passwords for git, so we used a **deploy key**:

```bash
ssh-keygen -t ed25519 -C "chess-ec2-deploy" -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub     # copy this
```
GitHub → repo → **Settings → Deploy keys → Add deploy key**, paste the key, and leave "Allow write access" **unchecked**.

```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  IdentityFile ~/.ssh/github_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config

ssh -T git@github.com            # should say "successfully authenticated"
git clone git@github.com:jashDevkar/chess-website.git
```

**Why:** A deploy key gives **read-only access to this one repo only**. If the server were ever hacked,
the attacker couldn't push code or touch your other repos. That's much safer than putting your
personal GitHub token on a server.

---

## Step 6: Run the backend with PM2

```bash
cd ~/chess-website/server
npm ci

cat > .env <<'EOF'
PORT=8000
RECONNECT_GRACE_MS=30000
CLIENT_ORIGIN=https://chess.jashdevkar.in
EOF

pm2 start server.js --name chess-server
pm2 save
pm2 startup        # prints a "sudo env PATH=..." command: copy and run it

pm2 status                     # should be "online"
curl http://localhost:8000     # {"message":"hello world"}
```

**Why:**
- `npm ci` installs exactly the versions in `package-lock.json`, so the server runs the same
  dependencies you tested locally.
- `.env` holds settings that differ between your laptop and production. It's in `.gitignore`, so it
  is created by hand on the server. `CLIENT_ORIGIN` tells the server to accept connections only from
  pages on your domain.
- If you ran `node server.js` directly, it would stop when you closed the SSH session, crash for good on
  an error, and not come back after a reboot. **PM2** fixes all three:
  - `pm2 start` runs it in the background and restarts it if it crashes
  - `pm2 save` + `pm2 startup` bring it back automatically after a reboot
- Fastify listens on `localhost` only, so the server can't be reached from outside. Only Nginx talks to it.

---

## Step 7: Build the frontend and set up Nginx

### Build

```bash
cd ~/chess-website/frontend
echo 'VITE_SERVER_URL=/' > .env.production
npm ci
npm run build                      # creates dist/

sudo mkdir -p /var/www/chess
sudo rsync -a --delete dist/ /var/www/chess/
```

**Why:**
- The browser can't run your `.tsx` files directly. `vite build` compiles everything into plain
  HTML, JS and CSS files in `dist/`.
- `VITE_SERVER_URL=/` means "connect to the same site this page came from". Vite bakes this value into
  the build, and `/` keeps working whether the site is opened by IP, by HTTP, or by HTTPS,
  so no rebuild is needed when the domain changes.
- The files are copied to `/var/www/chess` because Nginx runs as a different user (`www-data`), which
  isn't allowed to read inside `/home/ubuntu`.

### Nginx site config

`/etc/nginx/sites-available/chess`:

```nginx
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name chess.jashdevkar.in;

    root /var/www/chess;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /socket.io/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 3600s;
    }
}
```

```bash
sudo ln -sf /etc/nginx/sites-available/chess /etc/nginx/sites-enabled/chess
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t                  # always test before reloading
sudo systemctl reload nginx
```

**Why each part matters:**
- `root /var/www/chess`: serve the built frontend.
- `location /assets/` with a 1-year cache: Vite puts a content hash in asset filenames (`index-a1b2c3.js`),
  so a changed file gets a new name. Browsers can cache these forever and still pick up new versions.
- `location /socket.io/` sends game traffic to Node. The `Upgrade` / `Connection` headers and
  `proxy_http_version 1.1` are **required for WebSockets**. Without them, Socket.IO falls back to slow polling or fails.
- `proxy_read_timeout 3600s`: Nginx closes idle proxied connections after 60s by default, which
  would drop players in the middle of a quiet game.
- `sites-available` + a symlink in `sites-enabled` is Ubuntu's convention: configs live in one place,
  and you turn them on or off by adding or removing the link.
- `nginx -t` catches typos *before* they take the site down.

---

## Step 8: Point the domain at the server (DNS)

At BigRock → **Manage DNS Records → A → Add record**:

| Field | Value |
|---|---|
| Domain/Sub-domain | `chess` |
| IPv4 address | `<ELASTIC_IP>` |
| TTL | lowest available |

Check it:
```bash
dig +short chess.jashdevkar.in                  # should print <ELASTIC_IP>
dig +short chess.jashdevkar.in @8.8.8.8         # what Google's DNS sees
```

**Why:** DNS is the internet's phone book: it turns `chess.jashdevkar.in` into an IP address.
An **A record** maps a name to an IPv4 address. Typing only `chess` creates the subdomain, and the
provider appends `.jashdevkar.in`.

**Why the change isn't instant:** DNS answers are cached for the record's **TTL** (Time To Live). After
we changed the IP, Google and Cloudflare had the new value within minutes, but the Mac kept
the old one until its cache was cleared:
```bash
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder    # macOS
```

---

## Step 9: HTTPS with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d chess.jashdevkar.in     # choose "redirect" if asked
sudo certbot renew --dry-run                    # check that auto-renewal works

pm2 restart chess-server                        # pick up CLIENT_ORIGIN in .env
```

**Why:**
- Without HTTPS, browsers mark the site "Not secure", and everything (including game traffic) travels
  in plain text.
- **Let's Encrypt** gives free certificates. To prove you control the domain, it makes an HTTP request to
  your domain on port 80. That's why DNS had to point at the server and port 80 had to be open *first*.
- `certbot --nginx` edits the Nginx config for you: it adds the `listen 443 ssl` block with the
  certificate paths, plus a redirect from `http://` → `https://`.
- Certificates expire after **90 days**. Certbot installs a timer that renews them automatically, and
  `--dry-run` checks that this will work.

**Verified result:**
- `http://chess.jashdevkar.in` → `301` → `https://chess.jashdevkar.in/`
- HTTPS page: `200`, certificate valid (issuer: Let's Encrypt)
- Socket.IO handshake over HTTPS works, and returns `Access-Control-Allow-Origin: https://chess.jashdevkar.in`

---

## Updating the site after pushing new code

After `git push` from your laptop, SSH into the server and run:

```bash
cd ~/chess-website
git pull

# Backend changed?
cd server && npm ci && pm2 restart chess-server && cd ..

# Frontend changed?
cd frontend && npm ci && npm run build && sudo rsync -a --delete dist/ /var/www/chess/ && cd ..
```

No Nginx reload is needed for code changes, only for changes to the Nginx config.
Restarting the server ends any games in progress, because rooms live in memory.

---

## Useful commands

| Task | Command |
|---|---|
| Server status | `pm2 status` |
| Server logs | `pm2 logs chess-server --lines 50` |
| Restart server | `pm2 restart chess-server` |
| Test Nginx config | `sudo nginx -t` |
| Reload Nginx | `sudo systemctl reload nginx` |
| Nginx errors | `sudo tail -50 /var/log/nginx/error.log` |
| Certificate info | `sudo certbot certificates` |
| Disk space | `df -h /` |
| Memory | `free -h` |

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `Permission denied (publickey)` on SSH | Wrong path to the `.pem` file, or its permissions aren't `400` |
| `Password authentication is not supported` on git clone | Private repo: use the deploy key and the `git@github.com:` URL |
| Site doesn't load at all | Instance stopped, security group missing port 80/443, or DNS pointing at an old IP |
| `502 Bad Gateway` | Node server is down: check `pm2 status` / `pm2 logs` |
| Page loads but online play fails | Socket.IO proxy problem: check the `/socket.io/` block and the `CLIENT_ORIGIN` value |
| Build ends with just `Killed` | Ran out of RAM: add swap (below) |
| `No space left on device` | Disk full: `sudo apt clean && npm cache clean --force`, or enlarge the volume |

---

## Not done yet (worth doing later)

- **Swap file.** The instance has ~1 GB of RAM. Swap is disk space used as overflow memory, so that a
  memory spike (like `npm run build`) slows down instead of getting the process killed:
  ```bash
  sudo fallocate -l 1G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  ```
- **Bigger disk.** The root disk is ~8 GB. It can be enlarged without downtime: EC2 → Volumes → Modify,
  then `sudo growpart /dev/nvme0n1 1 && sudo resize2fs /dev/nvme0n1p1`.
- **Deploy script.** Turn the "Updating the site" commands into one script.
- **Billing alert.** AWS → Billing → Budgets: get an email if monthly cost goes over a small amount.
