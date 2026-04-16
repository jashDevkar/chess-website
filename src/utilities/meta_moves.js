class Pawn{
    constructor(color){
        this.color = color;
        this.canMove2Squares = true;
    }

    canMove2(){
        return this.canMove2Squares;
    }

    move(from,to){
        this.canMove2Squares = false;

    }
}


export default Pawn