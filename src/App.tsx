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
import bgImage from "../src/assets/image.png";
import moveSound from "../src/assets/audio/move-self.mp3";
import captureSound from "../src/assets/audio/capture.mp3";
import { moveController } from "./utilities/controller.js";
import { handleCastling, handleRookMove, type MovesReturnProps } from './utilities/pieces_moves.js'

const pieceImages = { wp, wr, wn, wb, wq, wk, bp, br, bn, bb, bq, bk };

// const promoteMap = {w:{wq,wn,wr,wb},b:{bq,bn,br,bb}}

const white = { wq, wn, wr, wb }
const black = { bq, bn, br, bb }


interface SelectedCellType {
  row: number;
  col: number
}




function App() {
  const [isBlackMove, setIsBlackMove] = useState(false);

  const [allMoves, setAllMoves] = useState({});

  const [openPromoteModal, setOpenPromoteModal] = useState(false);

  const [board, setBoard] = useState<Array<Array<string | null>>>(() => {
    const board: Array<Array<string | null>> = Array.from({ length: 8 }, () =>
      Array.from({ length: 8 }).fill(null),
    );
    placeWhitePieces(board);
    placeBlackPieces(board);
    return board;
  });

  const [selectedPiece, setSelectedPiece] = useState<SelectedCellType | null>(null);
  const [promoteMove, setPromoteMove] = useState<MovesReturnProps | null>(null);

  const [validMoves, setValidMoves] = useState<Array<MovesReturnProps>>([]);

  const moveAudioRef = useRef(new Audio(moveSound));
  const captureAudioRef = useRef(new Audio(captureSound));

  const handleValidMovesClick = ({ row: fromRow, col: fromCol, piece }: { row: number, col: number, piece: string }) => {

    const moves = moveController({ board, isBlackMove, fromRow, fromCol, piece });
    setValidMoves(moves);
  };

  const playMoveSound = () => {
    moveAudioRef.current.currentTime = 0;
    moveAudioRef.current.play();
  }

  const playCaptureSound = () => {
    captureAudioRef.current.currentTime = 0;
    captureAudioRef.current.play();
  }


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
        if (isValidMove.pawnPromote) {
          setOpenPromoteModal(true);
          setPromoteMove(isValidMove);
          return;
        }

        if(board[fromRow][fromCol] && board[fromRow][fromCol][1]== 'r'){
          handleRookMove({isBlackMove,fromCol});
        }

        if (isValidMove.isCasting) {
          handleCastling({ board, isBlackMove, toRow, toCol, fromRow, fromCol, validMove: isValidMove });
          setBoard(board);
          setValidMoves([]);
          playMoveSound();
          setIsBlackMove(prev=>!prev)
          return;
        }

        if (isValidMove.isCapture) {
          playCaptureSound()
        } else {
          playMoveSound();
        }





        board[toRow][toCol] = board[fromRow][fromCol]
        board[fromRow][fromCol] = null; 
        setBoard(board);
        setValidMoves([]);
        setIsBlackMove(prev=>!prev);
      }
    }
  };

  const handlePromot = (val: string) => {
    if (selectedPiece && promoteMove) {
      const toRow = promoteMove.row;
      const toCol = promoteMove.col;
      const fromRow = selectedPiece.row;
      const fromCol = selectedPiece.col
      if (promoteMove.isCapture) {
        captureAudioRef.current.currentTime = 0;
        captureAudioRef.current.play();
      }
      board[toRow][toCol] = val
      board[fromRow][fromCol] = null;

      setBoard(board);

      setValidMoves([]);
      setPromoteMove(null);
      setOpenPromoteModal(false);
    }
  }

  const moveMap = new Map(validMoves.map((m) => [`${m.row}-${m.col}`, m]));

  return (
    <div className={`flex justify-center items-center h-dvh bg-[#312E2B]`}>
      <div className={`rounded-xl ${isBlackMove ? "rotate-180" : ""}`}>
        {
          openPromoteModal && (
            <>
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-10 rounded-xl" />
              <div className={`bg-white  flex flex-col gap-2 absolute top-[50%] z-20 left-[50%] -translate-x-1/2 -translate-y-1/2 p-4 rounded-lg shadow-2xl ${isBlackMove ? 'rotate-180' : ''}`}>
                <h1 className="text-center">Choose a piece to promote!</h1>
                <div className="bg-transparent grid grid-cols-2 gap-2  p-4 rounded-lg ">

                  {
                    isBlackMove ?
                      Object.keys(black).map((i) => {
                        return <button className="hover:cursor-pointer" onClick={() => handlePromot(i)}><img src={black[i]} />
                        </button>
                      })
                      :
                      Object.keys(white).map((i) => {
                        return <button className="hover:cursor-pointer" onClick={() => handlePromot(i)}><img src={white[i]} />
                        </button>
                      })
                  }
                </div>
              </div>
            </>
          )
        }

        <div className={`w-full h-full bg-black/10 ${openPromoteModal ? 'blur-md' : null}`} />


        {board.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex" }}>
            {row.map((piece, colIndex) => {
              const isBlack = (rowIndex + colIndex) % 2 !== 0;
              const isSelected =
                selectedPiece?.row === rowIndex &&
                selectedPiece?.col === colIndex;

              const move = moveMap.get(`${rowIndex}-${colIndex}`);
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
                    const data = e.dataTransfer.getData("text/plain");
                  }}
                  onDrop={(e) => {
                    handleMove(rowIndex, colIndex);
                  }}
                  className={`relative w-20 h-20 ${isBlack ? "bg-green-700" : "bg-white"} ${isSelected ? "bg-blue-500" : ""} border-2 border-transparent hover:border-2 hover:border-yellow-500`}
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
                        // e.preventDefault()
                        if (
                          (isBlackMove && piece[0] == "b") ||
                          (!isBlackMove && piece[0] == "w")
                        ) {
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
