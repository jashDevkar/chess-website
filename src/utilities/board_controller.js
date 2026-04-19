// import { canPawnMoveTwoSquares } from "./checking_conditions.js";

// export class BoardController {
//     canMovePawn({ fromRow, fromCol, toRow, toCol, board, isBlackMove }) {
//         const canMoveTwoSquares = canPawnMoveTwoSquares({
//             fromRow,
//             fromCol,
//             toRow,
//             toCol,
//             isBlackMove,
//         });
//         const rowDiff = Math.abs(fromRow - toRow);
//         const colDiff = Math.abs(fromCol - toCol);

//         if (colDiff === 1 && rowDiff === 1) {
//             const movingPiece = board[fromRow][fromCol];
//             const targetPiece = board[toRow][toCol];
//             if (targetPiece !== null && targetPiece[0] !== movingPiece[0]) {
//                 return true;
//             }
//         }

  
//         if(colDiff !== 0) return false;

   
//         if (rowDiff > 2) return false;

   
//         if (board[toRow][toCol] !== null) return false;

   
//         if (rowDiff === 2) {
//             return canMoveTwoSquares;
//         }

     
//         return rowDiff === 1;
//     }
// }





export const clear_board = (board) => {
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            if (board[i][j] === "x") {
                board[i][j] = null;
            }
        }
    }
}