import { placeBlackPieces, placeWhitePieces } from "./utilities/place_pieces.js";
import wp from '../pieces/wp.svg'
import wr from '../pieces/wr.svg'
import wn from '../pieces/wn.svg'
import wb from '../pieces/wb.svg'
import wq from '../pieces/wq.svg'
import wk from '../pieces/wk.svg'
import bp from '../pieces/bp.svg'
import br from '../pieces/br.svg'
import bn from '../pieces/bn.svg'
import bb from '../pieces/bb.svg'
import bq from '../pieces/bq.svg'
import bk from '../pieces/bk.svg'
import { useState } from "react";

const pieceImages = { wp, wr, wn, wb, wq, wk ,bp,br,bn,bb,bq,bk};

function App() {
  const board = Array.from({ length: 8 }, () => Array.from({ length: 8 }).fill(null));
  placeWhitePieces(board);
  placeBlackPieces(board)

  const [isBlackMove,setIsBlackMove] = useState(false)
  const isBlackPerspective = isBlackMove

  const displayBoard = isBlackPerspective
    ? [...board].reverse().map(row => [...row].reverse())  
    : board;

  const toActual = (rowIndex,colIndex)=>{
    if(isBlackPerspective)return {row:7-rowIndex,col:7-colIndex}
    return {row:rowIndex,col:colIndex}
  }
  
  const handleClick=(rowIndex,colIndex)=>{
    const {row,col} = toActual(rowIndex,colIndex)
    
    console.log(row,"",col)
    
    setIsBlackMove(prev=>!prev)
  }

  return (
    <div className="flex justify-center items-center h-dvh">
      <div className="border-2 border-black">
        {displayBoard.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex" }}>
            {row.map((col, colIndex) => {
              const isBlack = (rowIndex + colIndex) % 2 !== 0;
              const value = displayBoard[rowIndex][colIndex];
              return (
                <div
                  key={colIndex}
                  onClick={()=>handleClick(rowIndex,colIndex)}
                  className={`w-15 h-15 ${isBlack ? "bg-green-600" : "bg-white"}`}
                >
                  {value && pieceImages[value] && (
                    <img src={pieceImages[value]}  className="w-full h-full" />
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


export default App