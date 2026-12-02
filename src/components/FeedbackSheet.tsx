import { CheckCircle, XCircle } from "@phosphor-icons/react/dist/ssr";
import { Button } from "./Button";

type Props = { state: "correct" | "wrong"; answer?: string; onContinue: () => void; testId?: string };

export function FeedbackSheet({ state, answer, onContinue, testId }: Props) {
  const ok = state === "correct";
  const Icon = ok ? CheckCircle : XCircle;
  return (
    <div role="status" aria-live="polite" data-testid={testId} className={`sheet ${ok ? "sheet-correct" : "sheet-wrong"}`}>
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <div className="flex items-center gap-3">
          <Icon size={36} weight="fill" aria-hidden />
          <div>
            <p className="text-xl font-extrabold">{ok ? "Doğru!" : "Yanlış"}</p>
            {!ok && answer && <p className="font-bold">Doğru cevap: {answer}</p>}
          </div>
        </div>
        <Button variant={ok ? "primary" : "danger"} onClick={onContinue} className="w-full">
          Devam
        </Button>
      </div>
    </div>
  );
}
