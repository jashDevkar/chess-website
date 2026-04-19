class Controller {

    /// pawn moves
    getValidPawnsMove({ fromRow, fromCol, board, isBlackMove }) {
        const ownColor = isBlackMove ? "b" : "w";
        const opponentColor = isBlackMove ? "w" : "b";
        const nextRow = isBlackMove ? fromRow + 1 : fromRow - 1;
        const startRow = isBlackMove ? 1 : 6;

        const validMoves = [];

        if (board[nextRow][fromCol] === null) {
            validMoves.push({ row: nextRow, col: fromCol, isCapture: false });

            if (fromRow === startRow) {
                const twoStepsRow = isBlackMove ? fromRow + 2 : fromRow - 2;
                if (board[twoStepsRow][fromCol] === null) {
                    validMoves.push({ row: twoStepsRow, col: fromCol, isCapture: false });
                }
            }
        }

        for (let col of [fromCol - 1, fromCol + 1]) {
            if (col >= 0 && col < 8) {
                if (
                    board[nextRow][col] != null &&
                    board[nextRow][col][0] === opponentColor
                ) {
                    validMoves.push({ row: nextRow, col: col, isCapture: true });
                }
            }
        }

        return validMoves;
    }


    /// knight moves
    getValidKnightMoves({ fromRow, fromCol, board, isBlackMove }) {
        console.log("knight get valid moves", {
            fromRow,
            fromCol,
            board,
            isBlackMove,
        });

        const ownColor = isBlackMove ? "b" : "w";
        const opponentColor = isBlackMove ? "w" : "b";

        const potentialMoves = [
            { row: fromRow + 2, col: fromCol - 1 },
            { row: fromRow + 2, col: fromCol + 1 },
            { row: fromRow + 1, col: fromCol + 2 },
            { row: fromRow + 1, col: fromCol - 2 },
            { row: fromRow - 1, col: fromCol + 2 },
            { row: fromRow - 1, col: fromCol - 2 },
            { row: fromRow - 2, col: fromCol + 1 },
            { row: fromRow - 2, col: fromCol - 1 },
        ];

        return potentialMoves
            ///filter out moves that are off the board
            .filter((move) =>move.row >= 0 && move.row < 8 && move.col >= 0 && move.col < 8,)
            ///filter out moves that have own pieces
            .filter((move) => board[move.row][move.col]?.[0] !== ownColor)
            ///mark captures
            .map((move) => ({...move,isCapture: board[move.row][move.col]?.[0] === opponentColor,}));
    }



    getValidBishopMoves({fromRow,fromCol,board,isBlackMove,validMovesRecieved}){
        const ownColor = isBlackMove ?"b":"w"
        const opponentColor = isBlackMove?"w":"b"
        const validMoves = validMovesRecieved??[]
        /// top right
        for(let i = 1;fromRow-i>=0 && fromCol + i<8;i++){
            const row = fromRow - i
            const col = fromCol + i
            if(board[row][col]!= null && board[row][col][0] === ownColor){
                break;
            }
            else if(board[row][col] ===null ){
                validMoves.push({row:row,col:col,isCapture:false})
            }
            
            else if(board[row][col]!= null &&board[row][col][0] === opponentColor  ){
                validMoves.push({row:row,col:col,isCapture:true})
                break;
            }
        }

        /// top left
        for(let i = 1;fromRow-i>=0 && fromCol - i>=0;i++){
            const row = fromRow - i
            const col = fromCol -i
            if(board[row][col]!= null && board[row][col][0] === ownColor){
                break;
            }
            else if(board[row][col] ===null ){
                validMoves.push({row:row,col:col,isCapture:false})
            }
            
            else if(board[row][col]!= null &&board[row][col][0] === opponentColor  ){
                validMoves.push({row:row,col:col,isCapture:true})
                break;
            }
        }


        /// bottom left
        for(let i = 1;fromRow+i<8 && fromCol - i>=0;i++){
            const row = fromRow + i
            const col = fromCol - i
            if(board[row][col]!= null && board[row][col][0] === ownColor){
                break;
            }
            else if(board[row][col] ===null ){
                validMoves.push({row:row,col:col,isCapture:false})
            }
            
            else if(board[row][col]!= null &&board[row][col][0] === opponentColor  ){
                validMoves.push({row:row,col:col,isCapture:true})
                break;
            }
        }


        ///bottom right
        for(let i = 1;fromRow+i<8 && fromCol +i<8;i++){
            const row = fromRow + i
            const col = fromCol + i
            if(board[row][col]!= null && board[row][col][0] === ownColor){
                break;
            }
            else if(board[row][col] ===null ){
                validMoves.push({row:row,col:col,isCapture:false})
            }
            
            else if(board[row][col]!= null &&board[row][col][0] === opponentColor  ){
                validMoves.push({row:row,col:col,isCapture:true})
                break;
            }
        }

        return validMoves
    }   



    getValidQueenMoves({fromRow,fromCol,board,isBlackMove}){
        const validMoves = []
        this.getValidBishopMoves({fromRow,fromCol,board,isBlackMove,validMovesRecieved:validMoves})
        this.getValidRookMoves({fromRow,fromCol,board,isBlackMove,validMovesRecieved:validMoves})

        return validMoves
    }


    getValidRookMoves({fromRow,fromCol,board,isBlackMove,validMovesRecieved}){
        const ownColor = isBlackMove ?"b":"w"
        const opponentColor = isBlackMove?"w":"b"
        const validMoves = validMovesRecieved??[]

        /// right
        for(let i = 1;fromCol+i<8;i++){
            const col = fromCol+i;

            if(board[fromRow][col] === null){
                validMoves.push({row:fromRow,col,isCapture:false});
            }
            else if (board[fromRow][col] !== null){
                if(board[fromRow][col][0] === ownColor)break;
                if(board[fromRow][col][0] === opponentColor){
                    validMoves.push({row:fromRow,col,isCapture:true});
                }
                break;
            }
        }

        //left
        for(let i = 1;fromCol-i>=0;i++){
            const col = fromCol-i;

            if(board[fromRow][col] === null){
                validMoves.push({row:fromRow,col,isCapture:false});
            }
            else if (board[fromRow][col] !== null){
                if(board[fromRow][col][0] === ownColor)break;
                if(board[fromRow][col][0] === opponentColor){
                    validMoves.push({row:fromRow,col,isCapture:true});
                }
                break;
            }
        }


        /// top
        for(let i = 1;fromRow-i>=0;i++){
            const row = fromRow-i;

            if(board[row][fromCol] === null){
                validMoves.push({row:row,col:fromCol,isCapture:false});
            }
            else if (board[row][fromCol] !== null){
                if(board[row][fromCol][0] === ownColor)break;
                if(board[row][fromCol][0] === opponentColor){
                    validMoves.push({row:row,col:fromCol,isCapture:true});
                }
                break;
            }
        }


        // bottom
        for(let i = 1;fromRow+i<8;i++){
            const row = fromRow+i;

            if(board[row][fromCol] === null){
                validMoves.push({row:row,col:fromCol,isCapture:false});
            }
            else if (board[row][fromCol] !== null){
                if(board[row][fromCol][0] === ownColor)break;
                if(board[row][fromCol][0] === opponentColor){
                    validMoves.push({row:row,col:fromCol,isCapture:true});
                }
                break;
            }
        }


        return validMoves


    }

    
}

export default Controller
