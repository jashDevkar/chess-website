export const canPawnMoveTwoSquares = ({fromRow,fromCol, toRow, toCol, isBlackMove}) => {
    if (isBlackMove) {
        return (fromRow ===1 && toRow ===3 && fromCol === toCol);
    } else {
        return (fromRow ===6 && toRow ===4 && fromCol === toCol);
    }
}


