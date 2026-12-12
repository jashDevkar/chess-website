import wp from "../../pieces/wp.svg";
import wr from "../../pieces/wr.svg";
import wn from "../../pieces/wn.svg";
import wb from "../../pieces/wb.svg";
import wq from "../../pieces/wq.svg";
import wk from "../../pieces/wk.svg";
import bp from "../../pieces/bp.svg";
import br from "../../pieces/br.svg";
import bn from "../../pieces/bn.svg";
import bb from "../../pieces/bb.svg";
import bq from "../../pieces/bq.svg";
import bk from "../../pieces/bk.svg";
import type { Color } from "./types";

export const pieceImages: Record<string, string> = { wp, wr, wn, wb, wq, wk, bp, br, bn, bb, bq, bk };

export const other = (c: Color): Color => (c === "w" ? "b" : "w");
