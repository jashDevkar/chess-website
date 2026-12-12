export const placeWhitePieces = (board: Array<Array<string | null>>) => {

        const whitePieces = ['wr','wn','wb','wq','wk','wb','wn','wr']
        for(let i =0;i<8;i++){
            board[7][i] = whitePieces[i]
            board[6][i] = "wp"
        }
}



export const placeBlackPieces = (board: Array<Array<string | null>>) => {

        const blackPieces = ['br','bn','bb','bq','bk','bb','bn','br']
        for(let i =0;i<8;i++){
            board[0][i] = blackPieces[i]
            board[1][i] = "bp"
        }
}
