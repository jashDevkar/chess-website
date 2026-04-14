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
  

  const [isBlackMove,setIsBlackMove] = useState(false)
  const [board,setBoard] = useState(()=>{
    const board = Array.from({ length: 8 }, () => Array.from({ length: 8 }).fill(null));
    placeWhitePieces(board);
    placeBlackPieces(board)
    return board
  })


  const [selectedPieces,setSelectedPieces] = useState(null)

  const displayBoard = isBlackPerspective
    ? [...board].reverse().map(row => [...row].reverse())  
    : board;

  const toActual = (rowIndex,colIndex)=>{
    if(isBlackMove)return {row:7-rowIndex,col:7-colIndex}
    return {row:rowIndex,col:colIndex}
  }
  
  const handleClick=(rowIndex,colIndex,value)=>{
    
    const {row,col} = toActual(rowIndex,colIndex)
    
    console.log(rowIndex,"",colIndex)

    if(!selectedPieces && board[row][col] != null){
      
        setSelectedPieces({row:row,col:col})
        return
      
    
    }

    if(selectedPieces){

      /// if user clicks on the same piece again
      if(selectedPieces.row === row && selectedPieces.col === col){
        setSelectedPieces(null)
        return
      }

      // const {actual_row,actual_col} = toActual(selectedPieces.row,selectedPieces.col)
      const piece  = board[selectedPieces.row][selectedPieces.col]

      // if selected cell is empty
      if (piece == null){
        return
      }

      

      //if user is white and tries to move white piece
      if(!isBlackMove && piece[0]=='w'){

        ///logic to handle piece move

        const newBoard = board.map(row=>[...row])
        newBoard[row][col] = piece
        newBoard[selectedPieces.row][selectedPieces.col] = null
        setBoard(newBoard)
    
        setIsBlackMove(true)
      }

      if(isBlackMove && piece[0]=='b'){
        const newBoard = board.map(row=>[...row])
        newBoard[row][col] = piece
        newBoard[selectedPieces.row][selectedPieces.col] = null
        setBoard(newBoard)
        setIsBlackMove(false)
      }

      setSelectedPieces(null)


    }
    
    
  }

  return (
    <div className="flex justify-center items-center h-dvh">
      <div className="border-2 border-black">
        {displayBoard.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex" }}>
            {row.map((piece, colIndex) => {
              const isBlack = (rowIndex + colIndex) % 2 !== 0;
              const actualPosition = toActual(rowIndex,colIndex)
              const isSelected = selectedPieces && selectedPieces.row === actualPosition.row && selectedPieces.col === actualPosition.col;
              return (
                <div
                  key={colIndex}
                  onClick={()=>{
                    handleClick(rowIndex,colIndex,value)
                  }}
                  className={`w-15 h-15 ${isBlack ? "bg-green-600" : "bg-white"}`}
                >
                  {piece && pieceImages[piece] && (
                    <img src={pieceImages[piece]}  className={`w-full h-full ${isSelected ? "ring-2 ring-blue-500" : ""}`} />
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