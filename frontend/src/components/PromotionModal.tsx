import Modal, { modalTitle } from "./Modal";
import { pieceImages } from "../game/pieces";
import type { Color } from "../game/types";

const CHOICES = [
  { piece: "q", label: "Queen" },
  { piece: "r", label: "Rook" },
  { piece: "b", label: "Bishop" },
  { piece: "n", label: "Knight" },
];

interface PromotionModalProps {
  color: Color;
  onPick: (piece: string) => void;
  onClose: () => void;
}

function PromotionModal({ color, onPick, onClose }: PromotionModalProps) {
  return (
    <Modal onClose={onClose}>
      <h2 className={modalTitle}>Promote your pawn</h2>
      <div className="mt-5 grid grid-cols-4 gap-2">
        {CHOICES.map(({ piece, label }) => (
          <button
            key={piece}
            onClick={() => onPick(color + piece)}
            aria-label={label}
            className="cursor-pointer rounded-xl bg-bone p-1 transition-colors hover:bg-[#f2d484]"
          >
            <img src={pieceImages[color + piece]} alt="" />
          </button>
        ))}
      </div>
    </Modal>
  );
}

export default PromotionModal;
