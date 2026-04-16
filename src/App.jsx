import {
  placeBlackPieces,
  placeWhitePieces,
} from "./utilities/place_pieces.js";
import wp from "../pieces/wp.svg";
import wr from "../pieces/wr.svg";
import wn from "../pieces/wn.svg";
import wb from "../pieces/wb.svg";
import wq from "../pieces/wq.svg";
import wk from "../pieces/wk.svg";
import bp from "../pieces/bp.svg";
import br from "../pieces/br.svg";
import bn from "../pieces/bn.svg";
import bb from "../pieces/bb.svg";
import bq from "../pieces/bq.svg";
import bk from "../pieces/bk.svg";
import { useState } from "react";
import Pawn from "./utilities/meta_moves.js";
import { BoardController } from "./utilities/board_controller.js";

const pieceImages = { wp, wr, wn, wb, wq, wk, bp, br, bn, bb, bq, bk };

const controller = new BoardController();

function App() {
  const [isBlackMove, setIsBlackMove] = useState(false);
  const [board, setBoard] = useState(() => {
    const board = Array.from({ length: 8 }, () =>
      Array.from({ length: 8 }).fill(null),
    );
    placeWhitePieces(board);
    placeBlackPieces(board);
    return board;
  });
  const [selectedPiece, setSelectedPiece] = useState(null);

  const handleClick = (rowIndex, colIndex) => {
    const piece = board[rowIndex][colIndex];

    if (!selectedPiece) {
      if (piece == null) return;
      setSelectedPiece({ row: rowIndex, col: colIndex });
      return;
    }

    // clicked same cell again → deselect
    if (selectedPiece.row === rowIndex && selectedPiece.col === colIndex) {
      setSelectedPiece(null);
      return;
    }

    if (
      selectedPiece &&
      piece &&
      piece[0] == board[selectedPiece.row][selectedPiece.col][0]
    ) {
      setSelectedPiece({ row: rowIndex, col: colIndex });
      return;
    }

    const movingPiece = board[selectedPiece.row][selectedPiece.col];
    if (movingPiece) {
      switch (movingPiece[1]) {
        case "p":
          const newBoard = board.map((row) => [...row]);
          const canMove = controller.canMovePawn({
            fromRow: selectedPiece.row,
            fromCol: selectedPiece.col,
            toRow: rowIndex,
            toCol: colIndex,
            board: newBoard,
            isBlackMove,
          });
          if (canMove) {
            newBoard[rowIndex][colIndex] = movingPiece;
            newBoard[selectedPiece.row][selectedPiece.col] = null;
            setBoard(newBoard);
            setIsBlackMove(prev=> !prev);
          } else {
            setSelectedPiece(null);
          }
          break;

        default:
          return;
      }
      return;
    }

    if (!isBlackMove && movingPiece[0] === "w") {
      // const newBoard = board.map(row => [...row])
      // newBoard[rowIndex][colIndex] = movingPiece
      // newBoard[selectedPiece.row][selectedPiece.col] = null
      // setBoard(newBoard)
      // setIsBlackMove(true)

      switch (movingPiece) {
        case "wp":
          const newBoard = board.map((row) => [...row]);
          const canMove = controller.canMovePawn({
            fromRow: selectedPiece.row,
            fromCol: selectedPiece.col,
            toRow: rowIndex,
            toCol: colIndex,
            board: newBoard,
            isBlackMove,
          });
          if (canMove) {
            newBoard[rowIndex][colIndex] = movingPiece;
            newBoard[selectedPiece.row][selectedPiece.col] = null;
            setBoard(newBoard);
            setIsBlackMove(true);
          } else {
            setSelectedPiece(null);
          }
          break;
      }
    }

    if (isBlackMove && movingPiece[0] === "b") {
      const newBoard = board.map((row) => [...row]);
      newBoard[rowIndex][colIndex] = movingPiece;
      newBoard[selectedPiece.row][selectedPiece.col] = null;
      setBoard(newBoard);
      setIsBlackMove(false);
    }

    setSelectedPiece(null);
  };

  return (
    <div className="flex justify-center items-center h-dvh">
      <div
        className={`border-2 border-black ${isBlackMove ? "rotate-180" : ""}`}
      >
        {board.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex" }}>
            {row.map((piece, colIndex) => {
              const isBlack = (rowIndex + colIndex) % 2 !== 0;
              const isSelected =
                selectedPiece?.row === rowIndex &&
                selectedPiece?.col === colIndex;
              return (
                <div
                  key={colIndex}
                  onClick={() => handleClick(rowIndex, colIndex)}
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const data = e.dataTransfer.getData("text/plain");
                    const { row: fromRow, col: fromCol } = JSON.parse(data);
                    // setSelectedPiece({ row: fromRow, col: fromCol })
                    handleClick(rowIndex, colIndex);
                  }}
                  className={`w-15 h-15 ${isBlack ? "bg-green-600" : "bg-white"}`}
                >
                  {piece && pieceImages[piece] && (
                    <img
                      src={pieceImages[piece]}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          "text/plain",
                          JSON.stringify({ row: rowIndex, col: colIndex }),
                        );

                        // also select piece (important)
                        setSelectedPiece({ row: rowIndex, col: colIndex });
                      }}
                      className={`w-full h-full ${isBlackMove ? "rotate-180" : ""} ${isSelected ? "bg-blue-500 border-2  border-transparent" : ""} hover:cursor-pointer hover:border-2 border-transparent`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
