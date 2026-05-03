class Controller {
    constructor() {
        this.didRightRookMoved = false;
        this.didLeftRookMoved = false;
        this.didKingMove = false;
    }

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

        return (
            potentialMoves
                ///filter out moves that are off the board
                .filter(
                    (move) =>
                        move.row >= 0 && move.row < 8 && move.col >= 0 && move.col < 8,
                )
                ///filter out moves that have own pieces
                .filter((move) => board[move.row][move.col]?.[0] !== ownColor)
                ///mark captures
                .map((move) => ({
                    ...move,
                    isCapture: board[move.row][move.col]?.[0] === opponentColor,
                }))
        );
    }

    getValidBishopMoves({
        fromRow,
        fromCol,
        board,
        isBlackMove,
        validMovesRecieved,
    }) {
        const ownColor = isBlackMove ? "b" : "w";
        const opponentColor = isBlackMove ? "w" : "b";
        const validMoves = validMovesRecieved ?? [];
        /// top right
        for (let i = 1; fromRow - i >= 0 && fromCol + i < 8; i++) {
            const row = fromRow - i;
            const col = fromCol + i;
            if (board[row][col] != null && board[row][col][0] === ownColor) {
                break;
            } else if (board[row][col] === null) {
                validMoves.push({ row: row, col: col, isCapture: false });
            } else if (
                board[row][col] != null &&
                board[row][col][0] === opponentColor
            ) {
                validMoves.push({ row: row, col: col, isCapture: true });
                break;
            }
        }

        /// top left
        for (let i = 1; fromRow - i >= 0 && fromCol - i >= 0; i++) {
            const row = fromRow - i;
            const col = fromCol - i;
            if (board[row][col] != null && board[row][col][0] === ownColor) {
                break;
            } else if (board[row][col] === null) {
                validMoves.push({ row: row, col: col, isCapture: false });
            } else if (
                board[row][col] != null &&
                board[row][col][0] === opponentColor
            ) {
                validMoves.push({ row: row, col: col, isCapture: true });
                break;
            }
        }

        /// bottom left
        for (let i = 1; fromRow + i < 8 && fromCol - i >= 0; i++) {
            const row = fromRow + i;
            const col = fromCol - i;
            if (board[row][col] != null && board[row][col][0] === ownColor) {
                break;
            } else if (board[row][col] === null) {
                validMoves.push({ row: row, col: col, isCapture: false });
            } else if (
                board[row][col] != null &&
                board[row][col][0] === opponentColor
            ) {
                validMoves.push({ row: row, col: col, isCapture: true });
                break;
            }
        }

        ///bottom right
        for (let i = 1; fromRow + i < 8 && fromCol + i < 8; i++) {
            const row = fromRow + i;
            const col = fromCol + i;
            if (board[row][col] != null && board[row][col][0] === ownColor) {
                break;
            } else if (board[row][col] === null) {
                validMoves.push({ row: row, col: col, isCapture: false });
            } else if (
                board[row][col] != null &&
                board[row][col][0] === opponentColor
            ) {
                validMoves.push({ row: row, col: col, isCapture: true });
                break;
            }
        }

        return validMoves;
    }

    getValidRookMoves({
        fromRow,
        fromCol,
        board,
        isBlackMove,
        validMovesRecieved,
    }) {
        const ownColor = isBlackMove ? "b" : "w";
        const opponentColor = isBlackMove ? "w" : "b";
        const validMoves = validMovesRecieved ?? [];

        /// right
        for (let i = 1; fromCol + i < 8; i++) {
            const col = fromCol + i;

            if (board[fromRow][col] === null) {
                validMoves.push({ row: fromRow, col, isCapture: false });
            } else if (board[fromRow][col] !== null) {
                if (board[fromRow][col][0] === ownColor) break;
                if (board[fromRow][col][0] === opponentColor) {
                    validMoves.push({ row: fromRow, col, isCapture: true });
                }
                break;
            }
        }

        //left
        for (let i = 1; fromCol - i >= 0; i++) {
            const col = fromCol - i;

            if (board[fromRow][col] === null) {
                validMoves.push({ row: fromRow, col, isCapture: false });
            } else if (board[fromRow][col] !== null) {
                if (board[fromRow][col][0] === ownColor) break;
                if (board[fromRow][col][0] === opponentColor) {
                    validMoves.push({ row: fromRow, col, isCapture: true });
                }
                break;
            }
        }

        /// top
        for (let i = 1; fromRow - i >= 0; i++) {
            const row = fromRow - i;

            if (board[row][fromCol] === null) {
                validMoves.push({ row: row, col: fromCol, isCapture: false });
            } else if (board[row][fromCol] !== null) {
                if (board[row][fromCol][0] === ownColor) break;
                if (board[row][fromCol][0] === opponentColor) {
                    validMoves.push({ row: row, col: fromCol, isCapture: true });
                }
                break;
            }
        }

        // bottom
        for (let i = 1; fromRow + i < 8; i++) {
            const row = fromRow + i;

            if (board[row][fromCol] === null) {
                validMoves.push({ row: row, col: fromCol, isCapture: false });
            } else if (board[row][fromCol] !== null) {
                if (board[row][fromCol][0] === ownColor) break;
                if (board[row][fromCol][0] === opponentColor) {
                    validMoves.push({ row: row, col: fromCol, isCapture: true });
                }
                break;
            }
        }

        if (isBlackMove) {
            if (fromRow == 0 && fromCol == 0) {
                this.didRightRookMoved = true;
            } else if (fromRow == 0 && fromCol == 7) {
                this.didLeftRookMoved = true;
            }
        } else {
            if (fromRow == 7 && fromCol == 0) {
                this.didLeftRookMoved = true;
            } else if (fromRow == 7 && fromCol == 7) {
                this.didRightRookMoved = true;
            }
        }

        return validMoves;
    }

    getValidQueenMoves({ fromRow, fromCol, board, isBlackMove }) {
        const validMoves = [];
        this.getValidBishopMoves({
            fromRow,
            fromCol,
            board,
            isBlackMove,
            validMovesRecieved: validMoves,
        });
        this.getValidRookMoves({
            fromRow,
            fromCol,
            board,
            isBlackMove,
            validMovesRecieved: validMoves,
        });

        return validMoves;
    }

    

    disableCastlingForRook({
        fromRow,
        fromCol,
        board,
        isBlackMove,
        validMovesRecieved,
    }) {
        if (isBlackMove) {
            if (fromRow == 0 && fromCol == 0) {
                this.didRightRookMoved = true;
            } else if (fromRow == 0 && fromCol == 7) {
                this.didLeftRookMoved = true;
            }
        } else {
            if (fromRow == 7 && fromCol == 0) {
                this.didLeftRookMoved = true;
            } else if (fromRow == 7 && fromCol == 7) {
                this.didRightRookMoved = true;
            }
        }
    }

    getValidKingMoves({
        fromRow,
        fromCol,
        board,
        isBlackMove,
        validMovesRecieved,
    }) {
        const ownColor = isBlackMove ? "b" : "w";
        const opponentColor = isBlackMove ? "w" : "b";
        const validMoves = validMovesRecieved ?? [];

        const potentialMoves = [
            { row: fromRow + 1, col: fromCol - 1 },
            { row: fromRow + 1, col: fromCol },
            { row: fromRow + 1, col: fromCol + 1 },
            { row: fromRow, col: fromCol + 1 },
            { row: fromRow - 1, col: fromCol + 1 },
            { row: fromRow - 1, col: fromCol },
            { row: fromRow - 1, col: fromCol - 1 },
            { row: fromRow, col: fromCol - 1 },
        ];

        for (let i = 0; i < potentialMoves.length; i++) {
            const move = potentialMoves[i];

            if (move.row < 8 && move.row > -1 && move.col < 8 && move.col > -1) {
                if (board[move.row][move.col] == null) {
                    validMoves.push({ row: move.row, col: move.col });
                } else {
                    /// TODO: handle move when we face oponent piece
                    /// check if the current move is present in that piece validMoves by switcing the color
                }
            }
        }

        if (isBlackMove) {
            if (!this.didKingMove) {
                if (!this.didRightRookMoved && board[fromRow][fromCol+2] == null) {

                    
                    validMoves.push({
                        row: fromRow,
                        col: fromCol + 2,
                        isCapture: false,
                        type: "castling",
                    });
                }
                if (!this.didLeftRookMoved && board[fromRow][fromCol-2] == null) {
                    validMoves.push({
                        row: fromRow,
                        col: fromCol - 2,
                        isCapture: false,
                        type: "castling",
                    });
                }
            }
        } else {
            if (!this.didKingMove) {
                if (!this.didRightRookMoved && board[fromRow][fromCol+2] == null) {
                    validMoves.push({
                        row: fromRow,
                        col: fromCol + 2,
                        isCapture: false,
                        type: "castling",
                    });
                }

                if (!this.didLeftRookMoved && board[fromRow][fromCol-2] == null) {
                    validMoves.push({
                        row: fromRow,
                        col: fromCol - 2,
                        isCapture: false,
                        type: "castling",
                    });
                }
            }
        }

        return validMoves;
    }
}

export default Controller;
