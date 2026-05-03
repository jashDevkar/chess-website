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
import { useEffect, useRef, useState } from "react";
import Controller from "./utilities/meta_moves.js";
import { clear_board } from "./utilities/board_controller.js";
import bgImage from "../src/assets/image.png";
import moveSound from "../src/assets/audio/move-self.mp3";
import captureSound from "../src/assets/audio/capture.mp3";

const pieceImages = { wp, wr, wn, wb, wq, wk, bp, br, bn, bb, bq, bk };

const wboardController = new Controller();
const bboardController = new Controller();

function App() {
  const [isBlackMove, setIsBlackMove] = useState(false);
  const[boardController,setBoardController] = useState(wboardController);

  const [board, setBoard] = useState(() => {
    const board = Array.from({ length: 8 }, () =>
      Array.from({ length: 8 }).fill(null),
    );
    placeWhitePieces(board);
    placeBlackPieces(board);
    return board;
  });

  const [selectedPiece, setSelectedPiece] = useState(null);

  const [validMoves, setValidMoves] = useState([]);

  const moveAudioRef = useRef(new Audio(moveSound));
  const captureAudioRef = useRef(new Audio(captureSound));

  useEffect(()=>{
    if(isBlackMove){
      setBoardController(bboardController)
    }
    else{
      setBoardController(wboardController)
    }
  },[isBlackMove])

  const handleValidMovesClick = ({ row, col, piece }) => {
    const new_board = board.map((row) => [...row]);

    clear_board(new_board);

    switch (piece[1]) {
      case "p":
        const moves = boardController.getValidPawnsMove({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });
        setValidMoves(moves);
        break;
      case "n":
        const knightMoves = boardController.getValidKnightMoves({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });

        setValidMoves(knightMoves);
        break;

      case "b":
        const bishoopMoves = boardController.getValidBishopMoves({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });
        setValidMoves(bishoopMoves);
        break;

      case "q":
        const queenMoves = boardController.getValidQueenMoves({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });
        setValidMoves(queenMoves);
        break;
      case "r":
        const rookMoves = boardController.getValidRookMoves({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });
        setValidMoves(rookMoves);
        break;

      case "k":
        const kingMoves = boardController.getValidKingMoves({
          fromRow: row,
          fromCol: col,
          board,
          isBlackMove,
        });
        setValidMoves(kingMoves)
      default:
        return;
    }
  };

  const handleMove = (rowIndex, colIndex, isCapturing) => {
    const cell = board[rowIndex][colIndex];

    if (selectedPiece) {
      const fromRow = selectedPiece.row;
      const fromCol = selectedPiece.col;
      const toRow = rowIndex;
      const toCol = colIndex;

      const isValidMove = validMoves.find(
        (move) => move.row == toRow && move.col == toCol,
      );


      if (isValidMove) {
        if (isValidMove.isCapture) {
          captureAudioRef.current.currentTime = 0;
          captureAudioRef.current.play();
        } else {
          moveAudioRef.current.currentTime = 0;
          moveAudioRef.current.play();
        }

        if(isValidMove.type == 'castling'){
          
        }
        const new_board = board.map((row) => [...row]);
        new_board[toRow][toCol] = new_board[fromRow][fromCol];
        clear_board(new_board);
        new_board[fromRow][fromCol] = null;
        setBoard(new_board);
        setIsBlackMove(!isBlackMove);
        setValidMoves([]);
      }
    }
  };

  return (
    <div className={`flex justify-center items-center h-dvh bg-[#312E2B]`}>
      <div
        className={`rounded-xl ${isBlackMove ? "rotate-180" : ""}`}
      >
        {board.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex" }}>
            {row.map((piece, colIndex) => {
              const isBlack = (rowIndex + colIndex) % 2 !== 0;
              const isSelected =
                selectedPiece?.row === rowIndex &&
                selectedPiece?.col === colIndex;

              const move = validMoves.find(
                (move) => move.row === rowIndex && move.col === colIndex,
              );
              return (
                <div
                  key={colIndex}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedPiece(null);
                      setValidMoves([]);
                      return;
                    }
                    if (
                      piece &&
                      piece[0] !== "x" &&
                      ((isBlackMove && piece[0] === "b") ||
                        (!isBlackMove && piece[0] === "w"))
                    ) {
                      setSelectedPiece({ row: rowIndex, col: colIndex });
                      handleValidMovesClick({
                        row: rowIndex,
                        col: colIndex,
                        piece,
                      });
                    } else {
                      handleMove(rowIndex, colIndex, move?.isCapture);
                      setSelectedPiece(null);
                      setValidMoves([]);
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const data = e.dataTransfer.getData("text/plain");
                    const { row: fromRow, col: fromCol } = JSON.parse(data);
                    handleMove(rowIndex, colIndex);
                  }}
                  className={`relative w-20 h-20 ${isBlack ? "bg-green-600" : "bg-white"} ${isSelected ? "bg-blue-500" : ""} border-2 border-transparent hover:border-2 hover:border-yellow-500`}
                >
                  {move && !move.isCapture && (
                    <div className="flex justify-center items-center w-full h-full">
                      <div className="w-5 h-5 bg-gray-800/70 rounded-full opacity-50"></div>
                    </div>
                  )}

                  {move && move.isCapture && (
                    <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
                      <div className="w-16 h-16 border-5 border-gray-400/90 rounded-full"></div>
                    </div>
                  )}

                  {piece && pieceImages[piece] && (
                    <img
                      src={pieceImages[piece]}
                      onDragStart={(e) => {
                        if (
                          (isBlackMove && piece[0] == "b") ||
                          (!isBlackMove && piece[0] == "w")
                        ) {
                          e.dataTransfer.setData(
                            "text/plain",
                            JSON.stringify({ row: rowIndex, col: colIndex }),
                          );

                          setSelectedPiece({ row: rowIndex, col: colIndex });
                          handleValidMovesClick({
                            row: rowIndex,
                            col: colIndex,
                            piece,
                          });
                        }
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
