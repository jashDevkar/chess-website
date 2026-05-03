interface isKingSafeType {
    board: Array<Array<string | null>>
    kingRow: number
    kingCol: number
    isBlackMove : boolean
}


// const getValidMoves = ({piece}){
//     const controller = 
// }

const isKingSafe = ({board,kingRow,kingCol,isBlackMove}:isKingSafeType):boolean=>{
    const ownPieceStartWord = isBlackMove?'b':'w'
    const oponentPieceStartWord = isBlackMove?'w':'b'
    const pieces = new Set()

    for(let i=0;i<8;i++){
        for(let j=0;j<8;j++){
            const cell = board[i][j]
            if(cell !== null && cell[0] == oponentPieceStartWord){
                pieces.add([board[i][j],i,j])
            }
        }
    }

   


    return false
}