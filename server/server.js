import 'dotenv/config'
import Fastify from 'fastify'
import { Server } from 'socket.io'
import { registerRoomHandlers } from './rooms.js'

const PORT = Number(process.env.PORT) || 8000

const fastify = Fastify({
    logger: true
})

fastify.get("/", (req, reply) => {
    reply.status(200).send({ "message": "hello world" });
})


const io = new Server(fastify.server, {
    cors: { origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }
})
registerRoomHandlers(io)

fastify.listen({ port: PORT }, (err) => {
    if (err) {
        fastify.log.error(err)
        process.exit(1)
    }
})


export default fastify;
