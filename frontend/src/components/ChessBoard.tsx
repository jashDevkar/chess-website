import { useState, type CSSProperties, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { pieceImages } from "../game/pieces";
import type { Board, Color, NetMove } from "../game/types";
import type { MovesReturnProps } from "../utilities/pieces_moves";

const FILES = "abcdefgh";
const coordClass = "text-[calc(var(--sq)*0.17)] leading-none font-semibold text-bone/80";

export const boardSizeVars = {
  "--sq": "min(76px, calc((100vw - 24px) / 8.64), calc((100dvh - 200px) / 8.64))",
  "--pad": "calc(var(--sq) * 0.32)",
  "--w": "calc(var(--sq) * 8 + var(--pad) * 2)",
} as CSSProperties;

type Square = { row: number; col: number };

const toSquare = (id: string | number) => String(id).split("-").map(Number) as [number, number];

interface ChessBoardProps {
  board: Board;
  flipped: boolean;
  selected: Square | null;
  validMoves: MovesReturnProps[];
  lastMove: NetMove | null;
  check: Square | null;
  movable: Color | null;
  onSquareClick: (row: number, col: number) => void;
  children?: ReactNode;
}

function ChessBoard({
  board,
  flipped,
  selected,
  validMoves,
  lastMove,
  check,
  movable,
  onSquareClick,
  children,
}: ChessBoardProps) {
  const order = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const moveMap = new Map(validMoves.map((m) => [`${m.row}-${m.col}`, m]));
  const [dragging, setDragging] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const onDragStart = ({ active }: DragStartEvent) => {
    const [row, col] = toSquare(active.id);
    setDragging(board[row][col]);
    if (!(selected?.row === row && selected?.col === col)) onSquareClick(row, col);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    if (over && over.id !== active.id) onSquareClick(...toSquare(over.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      <div className="relative w-(--w) rounded-xl bg-frame p-(--pad) shadow-[0_28px_60px_-20px_rgba(0,0,0,0.75)]">
        <div className="relative overflow-hidden rounded-[3px]">
          {order.map((row) => (
            <div key={row} className="flex">
              {order.map((col) => {
                const piece = board[row][col];
                const isLast =
                  !!lastMove &&
                  ((lastMove.fromRow === row && lastMove.fromCol === col) ||
                    (lastMove.toRow === row && lastMove.toCol === col));
                return (
                  <BoardSquare
                    key={col}
                    row={row}
                    col={col}
                    piece={piece}
                    highlight={(selected?.row === row && selected?.col === col) || isLast}
                    inCheck={check?.row === row && check?.col === col}
                    move={moveMap.get(`${row}-${col}`)}
                    canDrag={!!piece && piece[0] === movable}
                    clickable={!!movable}
                    onClick={() => onSquareClick(row, col)}
                  />
                );
              })}
            </div>
          ))}
          {children}
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-(--pad) bottom-0 flex h-(--pad) items-center">
          {order.map((col) => (
            <span key={col} className={coordClass + " w-(--sq) text-center"}>
              {FILES[col]}
            </span>
          ))}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-(--pad) left-0 flex w-(--pad) flex-col">
          {order.map((row) => (
            <span key={row} className={coordClass + " flex h-(--sq) items-center justify-center"}>
              {8 - row}
            </span>
          ))}
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {dragging && (
          <img
            src={pieceImages[dragging]}
            alt=""
            className="h-(--sq) w-(--sq) scale-110 cursor-grabbing drop-shadow-[0_8px_10px_rgba(0,0,0,0.45)]"
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}

interface BoardSquareProps {
  row: number;
  col: number;
  piece: string | null;
  highlight: boolean;
  inCheck: boolean;
  move?: MovesReturnProps;
  canDrag: boolean;
  clickable: boolean;
  onClick: () => void;
}

function BoardSquare({ row, col, piece, highlight, inCheck, move, canDrag, clickable, onClick }: BoardSquareProps) {
  const id = `${row}-${col}`;
  const { setNodeRef: dropRef } = useDroppable({ id });
  const { setNodeRef: dragRef, listeners, isDragging } = useDraggable({ id, disabled: !canDrag });
  const dark = (row + col) % 2 === 1;

  return (
    <div
      ref={dropRef}
      data-square={id}
      onClick={onClick}
      className={`relative h-(--sq) w-(--sq) ${
        highlight ? (dark ? "bg-brass" : "bg-[#f2d484]") : dark ? "bg-teak" : "bg-bone"
      } ${clickable ? "cursor-pointer" : ""}`}
    >
      {inCheck && (
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(226,65,46,0.95)_0%,rgba(226,65,46,0.55)_45%,transparent_75%)]" />
      )}
      {piece && (
        <img
          ref={dragRef}
          {...listeners}
          src={pieceImages[piece]}
          alt=""
          draggable={false}
          className={`relative h-full w-full touch-none select-none outline-none ${canDrag ? "cursor-grab" : ""} ${
            isDragging ? "opacity-30" : ""
          }`}
        />
      )}
      {move && !move.isCapture && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[28%] w-[28%] rounded-full bg-hand/25" />
        </div>
      )}
      {move?.isCapture && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[90%] w-[90%] rounded-full border-[length:calc(var(--sq)*0.08)] border-hand/25" />
        </div>
      )}
    </div>
  );
}

export default ChessBoard;
