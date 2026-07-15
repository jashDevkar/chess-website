/// This page gets all the moves of a piece irresoective if the king is safe or not

export interface getValidMovesProps {
    fromRow: number;
    fromCol: number;
    isBlackMove: boolean;
    board: Array<Array<string | null>>;
}

export interface MovesReturnProps {
    row: number;
    col: number;
    isCapture: boolean;
    isCasting?: boolean;
    pawnPromote?: boolean;
    kingSideCastling?: boolean;
}

interface CastlingInternalProp {
    kingMoved: boolean;
    kingSideRookMoved: boolean;
    queenSideRookMoved: boolean;
}

interface CastlingProps {
    white: CastlingInternalProp;
    black: CastlingInternalProp;
}

const castlingRights: CastlingProps = {
    white: {
        kingMoved: false,
        kingSideRookMoved: false,
        queenSideRookMoved: false
    },
    black: {
        kingMoved: false,
        kingSideRookMoved: false,
        queenSideRookMoved: false
    }
};



export const handleCastling = ({ board, validMove, isBlackMove, toRow, toCol, fromRow, fromCol }: { board: Array<Array<string | null>>, validMove: MovesReturnProps, isBlackMove: boolean, toRow: number, toCol: number, fromRow: number, fromCol: number }) => {

    board[toRow][toCol] = board[fromRow][fromCol];
    board[fromRow][fromCol] = null;

    let rook = validMove.kingSideCastling ? toCol - 1 : toCol + 1;

    const rookColor = isBlackMove ? "br" : "wr";

    board[fromRow][rook] = rookColor;

    if (validMove.kingSideCastling) {
        board[fromRow][7] = null;

    }
    else {
        board[fromRow][0] = null;
    }


    if (isBlackMove) {
        castlingRights.black.kingMoved = true;
    }
    else {
        castlingRights.white.kingMoved = true;
    }


}

const canCastleWithRook = ({fromRow,board}:{fromRow:number,board:Array<Array<string|null>>})=>{
    return board[fromRow][1] == null && board[fromRow][2] == null && board[fromRow][3] == null
}


export const handleRookMove = ({ isBlackMove, fromCol, }: { isBlackMove: boolean, fromCol: number }) => {
    if (fromCol == 7) {
        if (isBlackMove) {
            castlingRights.black.kingSideRookMoved = true;
        }
        else {
            castlingRights.white.kingSideRookMoved = true;
        }
    }
    else {
        if (isBlackMove) {
            castlingRights.black.queenSideRookMoved = true;
        }
        else {
            castlingRights.white.queenSideRookMoved = true;
        }
    }
}


export const clear_board = (board: Array<Array<string | any>>) => {
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            if (board[i][j] === "x") {
                board[i][j] = null;
            }
        }
    }
};


export const getValidPawnsMove = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {
    const ownColor = isBlackMove ? "b" : "w";
    const opponentColor = isBlackMove ? "w" : "b";
    const nextRow = isBlackMove ? fromRow + 1 : fromRow - 1;
    const startRow = isBlackMove ? 1 : 6;
    const lastRow = isBlackMove ? 7 : 0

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
            if (board[nextRow][col] != null && board[nextRow][col][0] === opponentColor) {
                const move: MovesReturnProps = { row: nextRow, col: col, isCapture: true }

                if (lastRow === nextRow) {
                    move['pawnPromote'] = true;
                }
                validMoves.push(move);
            }
        }
    }

    return validMoves;
};

export const getValidKnightMoves = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {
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
};

export const getValidBishopMoves = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {
    const ownColor = isBlackMove ? "b" : "w";
    const opponentColor = isBlackMove ? "w" : "b";
    const validMoves = [];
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
};

export const getValidRookMoves = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {
    const ownColor = isBlackMove ? "b" : "w";
    const opponentColor = isBlackMove ? "w" : "b";
    const validMoves = [];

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

    // if (isBlackMove) {
    //     if (fromRow == 0 && fromCol == 0) {
    //         this.didRightRookMoved = true;
    //     } else if (fromRow == 0 && fromCol == 7) {
    //         this.didLeftRookMoved = true;
    //     }
    // } else {
    //     if (fromRow == 7 && fromCol == 0) {
    //         this.didLeftRookMoved = true;
    //     } else if (fromRow == 7 && fromCol == 7) {
    //         this.didRightRookMoved = true;
    //     }
    // }

    return validMoves;
};

export const getValidQueenMoves = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {


    return [...getValidBishopMoves({ fromRow, fromCol, board, isBlackMove, }),
    ...getValidRookMoves({ fromRow, fromCol, board, isBlackMove, })
    ];
};

export const getValidKingMoves = ({
    fromRow,
    fromCol,
    board,
    isBlackMove,
}: getValidMovesProps): Array<MovesReturnProps> => {
    const ownColor = isBlackMove ? "b" : "w";
    const opponentColor = isBlackMove ? "w" : "b";
    const validMoves: Array<MovesReturnProps> = [];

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
            const cell = board[move.row][move.col];
            if (cell == null) {
                validMoves.push({ row: move.row, col: move.col, isCapture: false });
            } else if (cell && cell[0] == opponentColor) {
                validMoves.push({ row: move.row, col: move.col, isCapture: true });
            }
        }
    }


    if (isBlackMove) {
        if (!castlingRights.black.kingMoved) {
            if (!castlingRights.black.queenSideRookMoved && canCastleWithRook({fromRow,board}) && board[0][0] == 'br') {

                validMoves.push({
                    row: fromRow,
                    col: fromCol - 2,
                    isCapture: false,
                    isCasting: true,



                });
            }
            if (!castlingRights.black.kingSideRookMoved && board[fromRow][fromCol + 1] == null && board[fromRow][fromCol + 2] == null && board[0][7] == 'br') {
                validMoves.push({
                    row: fromRow,
                    col: fromCol + 2,
                    isCapture: false,
                    isCasting: true,
                    kingSideCastling: true
                });
            }
        }
    } else {
        if (!castlingRights.white.kingMoved) {
            if (!castlingRights.white.queenSideRookMoved && canCastleWithRook({fromRow,board}) && board[7][0] == 'wr') {
                validMoves.push({
                    row: fromRow,
                    col: fromCol - 2,
                    isCapture: false,
                    isCasting: true,
                });
            }

            if (!castlingRights.white.kingSideRookMoved &&board[fromRow][fromCol+1] == null &&board[fromRow][fromCol + 2] == null && board[7][7] == 'wr') {
                validMoves.push({
                    row: fromRow,
                    col: fromCol + 2,
                    isCapture: false,
                    isCasting: true,
                    kingSideCastling: true,
                });
            }
        }
    }

    return validMoves;
};





