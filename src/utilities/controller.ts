import {
  getValidBishopMoves,
  getValidKingMoves,
  getValidKnightMoves,
  getValidPawnsMove,
  getValidQueenMoves,
  getValidRookMoves,
} from "./pieces_moves";
interface OponentMoveProps {
  board: Array<Array<string | null>>;
  isBlackMove: boolean;
}

interface getValidMovesProps {
  piece: string;
  board: Array<Array<string | null>>;
  isBlackMove: boolean;
  fromRow: number;
  fromCol: number;
}

interface OponentPiecesReturnProp {
  piece: string;
  fromRow: number;
  fromCol: number;
}

interface getKingPositionProp {
  board: Array<Array<string | null>>;
  isBlackMove: boolean;
}

export const getMoves = ({
  piece,
  board,
  isBlackMove,
  fromRow: row,
  fromCol: col,
}: getValidMovesProps) => {
  switch (piece[1]) {
    case "p":
      return getValidPawnsMove({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    case "n":
      return getValidKnightMoves({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    case "b":
      return getValidBishopMoves({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    case "q":
      return getValidQueenMoves({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    case "r":
      return getValidRookMoves({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    case "k":
      return getValidKingMoves({
        fromRow: row,
        fromCol: col,
        board,
        isBlackMove,
      });

    default:
      return [];
  }
};

export const getKingPosition = ({
  board,
  isBlackMove,
}: getKingPositionProp): Array<number> => {
  const kingPiece = isBlackMove ? "bk" : "wk";
  const position = [];

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (piece && piece === kingPiece) {
        position.push(i);
        position.push(j);
      }
    }
  }

  return position;
};

export const getOponentPieces = ({
  board,
  isBlackMove,
}: OponentMoveProps): Array<OponentPiecesReturnProp> => {
  const moves: Array<OponentPiecesReturnProp> = [];

  const oponentColor = isBlackMove ? "w" : "b";

  for (let i = 0; i <= 7; i++) {
    for (let j = 0; j <= 7; j++) {
      const piece = board[i][j];
      if (piece && piece[0] == oponentColor) {
        moves.push({ piece: piece, fromRow: i, fromCol: j });
      }
    }
  }

  return moves;
};

export const isKingSafe = ({
  kingRow,
  kingCol,
  board,
  oponentPieces,
  oponentColor,
}: {
  kingRow: number;
  kingCol: number;
  board: Array<Array<string | null>>;
  oponentPieces: Array<OponentPiecesReturnProp>;
  oponentColor: boolean;
}): boolean => {

  for (const opo of oponentPieces) {
    const opoMoves = getMoves({
      board: board,
      piece: opo.piece,
      fromRow: opo.fromRow,
      fromCol: opo.fromCol,
      isBlackMove: oponentColor,
    });

    const includesKingPosi = opoMoves.find(move => move.row === kingRow && move.col === kingCol);
    if (includesKingPosi !== undefined) {
      return false
    }
  }

  return true;


};

const checkKingIsSafe = ({ isBlackMove, board, fromRow, fromCol }: { isBlackMove: boolean, board: Array<Array<string | null>>, fromRow: number, fromCol: number }) => {



  const opponentColor = isBlackMove ? 'w' : 'b';

  const orthogonalPieces = new Set([opponentColor + 'r', opponentColor + 'q']);
  //check top
  for (let i = fromRow - 1; i >= 0; i--) {
    const piece = board[i][fromCol];
     const oneStep = (fromRow - i === 1)
    if (piece) {
      if (orthogonalPieces.has(piece) || (oneStep && piece == opponentColor+'k')) {
        return false;
      }
      break;
    }
  }

  //check down
  for (let i = fromRow + 1; i <= 7; i++) {
    const piece = board[i][fromCol];
     const oneStep = (i - fromRow === 1)
    if (piece) {
      if (orthogonalPieces.has(piece) || (oneStep && piece == opponentColor+'k')) {
        return false;
      }
      break;
    }
  }

  //check right
  for (let i = fromCol + 1; i <= 7; i++) {
    const piece = board[fromRow][i];
     const oneStep = (i - fromCol === 1)
    if (piece) {
      if (orthogonalPieces.has(piece) || (oneStep && piece == opponentColor+'k')) {
        return false;
      }
      break;
    }
  }


  //check left
  for (let i = fromCol - 1; i >=0; i--) {
    const piece = board[fromRow][i];
    const oneStep = (fromCol - i === 1)
    if (piece) {
      if (orthogonalPieces.has(piece)||  (oneStep && piece == opponentColor+'k')) {
        return false;
      }
      break;
    }
  }

  const  diagonal = new Set([opponentColor + 'b', opponentColor + 'q']);
  


  //check left upper diagonal
  for (let i = fromRow-1, j = fromCol-1; i >= 0 && j >= 0; j--, i--) {
    const piece = board[i][j];
    const oneStep = (fromRow-i === 1 && fromCol - j === 1);
    const checkPawn = (!isBlackMove && oneStep)
    if (piece) {
      if (diagonal.has(piece) || (oneStep && piece == opponentColor+'k') || (checkPawn && piece == opponentColor+'p')) {
        return false;
      }
      break;
    }
  }


  //check right upper diagonal
  for (let i = fromRow-1, j = fromCol+1; i >= 0 && j <= 7; i--, j++) {
    const piece = board[i][j];
    const oneStep = (fromRow-i === 1 && j - fromCol === 1);
    const checkPawn = (!isBlackMove && oneStep)
    if (piece) {
      if (diagonal.has(piece) || (oneStep && piece == opponentColor+'k') || (checkPawn && piece == opponentColor+'p')) {
        return false;
      }
      break;
    }
  }


  



  //check left bottom diagonal
  for (let i = fromRow+1, j = fromCol-1; i <= 7 && j >= 0; i++, j--) {
    const piece = board[i][j];
    const oneStep = (i-fromRow === 1 && fromCol - j === 1);
    const checkPawn = (isBlackMove && oneStep)
    if (piece) {
      if (diagonal.has(piece)|| (oneStep && piece == opponentColor+'k') || (checkPawn && piece == opponentColor+'p')) {
        return false;
      }
      break;
    }
  }




  //check right bottom diagonal
  for (let i = fromRow+1, j = fromCol+1; i <= 7 && j <=7; i++, j++) {
    const piece = board[i][j];
    const oneStep = (i-fromRow === 1 && j - fromCol === 1);
    const checkPawn = (isBlackMove && oneStep)
    if (piece) {
      if (diagonal.has(piece)|| (oneStep && piece == opponentColor+'k') || (checkPawn && piece == opponentColor+'p')) {
        return false;
      }
      break;
    }
  }


  const knightMoves = getValidKnightMoves({fromRow,fromCol,board,isBlackMove});


  for(const move of knightMoves){
    if(board[move.row][move.col] === opponentColor+'n' ){
      return false;
    }
  }


  return true;


}


export const moveController = ({
  board,
  isBlackMove,
  fromRow,
  fromCol,
  piece
}: getValidMovesProps) => {
  const board_copy = structuredClone(board)
  // const piece = board[fromRow][fromCol]?? "" ;
  const ownColor = isBlackMove ? "b" : "w";
  const oponentColor = !isBlackMove;

  const moves = getMoves({ piece: piece, board: board_copy, isBlackMove, fromRow, fromCol });


  const validMoves = []

  for (const move of moves) {
    const tempPiece = board_copy[move.row][move.col]
    board_copy[move.row][move.col] = piece;
    board_copy[fromRow][fromCol] = null
    const [kingRow, kingCol] = getKingPosition({ board: board_copy, isBlackMove });
    // const oponentPieces = getOponentPieces({ board: board_copy, isBlackMove });
    const kingSafe = checkKingIsSafe({isBlackMove,board:board_copy,fromRow:kingRow,fromCol:kingCol  })
    if (kingSafe) {
      validMoves.push(move);
    }

    board_copy[move.row][move.col] = tempPiece;
    board_copy[fromRow][fromCol] = piece
  }

  console.log('valid moves: ', validMoves)

  return validMoves
};
