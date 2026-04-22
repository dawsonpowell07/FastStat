"use client";

import { useForm, useWatch, Control, UseFormRegister, FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------

const MOCK_PLAYERS = [
  { id: "1",  name: "Marcus Thompson",  number: 3,  position: "PG" },
  { id: "2",  name: "Devon Carter",     number: 11, position: "SG" },
  { id: "3",  name: "Jaylen Brooks",    number: 23, position: "SF" },
  { id: "4",  name: "Malik Washington", number: 34, position: "PF" },
  { id: "5",  name: "Darius Hill",      number: 42, position: "C"  },
  { id: "6",  name: "Rasheed Monroe",   number: 7,  position: "G"  },
  { id: "7",  name: "Tremaine Cole",    number: 15, position: "F"  },
  { id: "8",  name: "Xavier Lewis",     number: 0,  position: "G"  },
  { id: "9",  name: "Jordan Price",     number: 25, position: "F"  },
  { id: "10", name: "Isaiah Grant",     number: 1,  position: "G"  },
];

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

// Coerces empty string / NaN → undefined, otherwise parses as integer
const optInt = (min = 0, max = 9999) =>
  z.preprocess(
    (v) => {
      if (v === "" || v === null || v === undefined) return undefined;
      const n = Number(v);
      return isNaN(n) ? undefined : n;
    },
    z.number().int().min(min, `Min ${min}`).max(max, `Max ${max}`).optional()
  );

const playerSchema = z
  .object({
    min:       optInt(0, 48),
    fgm:       optInt(0, 50),
    fga:       optInt(0, 50),
    tpm:       optInt(0, 30),
    tpa:       optInt(0, 30),
    ftm:       optInt(0, 30),
    fta:       optInt(0, 30),
    oreb:      optInt(0, 20),
    dreb:      optInt(0, 20),
    ast:       optInt(0, 30),
    stl:       optInt(0, 10),
    blk:       optInt(0, 10),
    to:        optInt(0, 20),
    pf:        optInt(0, 6),
    pts:       optInt(0, 100),
    plusMinus: optInt(-99, 99),
  })
  .superRefine((d, ctx) => {
    if (d.fgm !== undefined && d.fga !== undefined && d.fgm > d.fga)
      ctx.addIssue({ code: "custom", message: "FGM > FGA", path: ["fgm"] });
    if (d.tpm !== undefined && d.tpa !== undefined && d.tpm > d.tpa)
      ctx.addIssue({ code: "custom", message: "3PM > 3PA", path: ["tpm"] });
    if (d.tpm !== undefined && d.fgm !== undefined && d.tpm > d.fgm)
      ctx.addIssue({ code: "custom", message: "3PM > FGM", path: ["tpm"] });
    if (d.tpa !== undefined && d.fga !== undefined && d.tpa > d.fga)
      ctx.addIssue({ code: "custom", message: "3PA > FGA", path: ["tpa"] });
    if (d.ftm !== undefined && d.fta !== undefined && d.ftm > d.fta)
      ctx.addIssue({ code: "custom", message: "FTM > FTA", path: ["ftm"] });
  });

const formSchema = z.object({
  players: z.array(playerSchema),
});

type FormValues = z.infer<typeof formSchema>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toNum(v: unknown): number | undefined {
  if (v === "" || v === null || v === undefined) return undefined;
  const n = Number(v);
  return isNaN(n) ? undefined : n;
}

function pct(made: unknown, att: unknown): string {
  const m = toNum(made);
  const a = toNum(att);
  if (m === undefined || a === undefined || a === 0) return "—";
  return ((m / a) * 100).toFixed(1);
}

function sumReb(oreb: unknown, dreb: unknown): string {
  const o = toNum(oreb);
  const d = toNum(dreb);
  if (o === undefined && d === undefined) return "—";
  return String((o ?? 0) + (d ?? 0));
}

// ---------------------------------------------------------------------------
// PlayerRow — isolated useWatch so only this row re-renders on its changes
// ---------------------------------------------------------------------------

type PlayerRowProps = {
  player: (typeof MOCK_PLAYERS)[0];
  index: number;
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
  errors: FieldErrors<FormValues>;
};

function PlayerRow({ player, index, register, control, errors }: PlayerRowProps) {
  const vals = useWatch({ control, name: `players.${index}` });
  const e = errors.players?.[index];

  const field = (
    key: keyof FormValues["players"][0],
    opts: { allowNeg?: boolean } = {}
  ) => (
    <Input
      {...register(`players.${index}.${key}`)}
      type="number"
      min={opts.allowNeg ? undefined : 0}
      placeholder="—"
      aria-invalid={!!e?.[key]}
      className={cn(
        "h-8 w-14 text-center px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
        e?.[key] && "border-destructive focus-visible:ring-destructive"
      )}
    />
  );

  const calc = (value: string) => (
    <span className="text-muted-foreground tabular-nums">{value}</span>
  );

  return (
    <TableRow>
      <TableCell className="font-medium whitespace-nowrap">
        {player.number} {player.name}
        <span className="ml-1 text-xs text-muted-foreground">{player.position}</span>
      </TableCell>
      <TableCell>{field("min")}</TableCell>
      <TableCell>{field("fgm")}</TableCell>
      <TableCell>{field("fga")}</TableCell>
      <TableCell>{calc(pct(vals?.fgm, vals?.fga))}</TableCell>
      <TableCell>{field("tpm")}</TableCell>
      <TableCell>{field("tpa")}</TableCell>
      <TableCell>{calc(pct(vals?.tpm, vals?.tpa))}</TableCell>
      <TableCell>{field("ftm")}</TableCell>
      <TableCell>{field("fta")}</TableCell>
      <TableCell>{calc(pct(vals?.ftm, vals?.fta))}</TableCell>
      <TableCell>{field("oreb")}</TableCell>
      <TableCell>{field("dreb")}</TableCell>
      <TableCell>{calc(sumReb(vals?.oreb, vals?.dreb))}</TableCell>

      <TableCell>{field("ast")}</TableCell>
      <TableCell>{field("stl")}</TableCell>
      <TableCell>{field("blk")}</TableCell>
      <TableCell>{field("to")}</TableCell>
      <TableCell>{field("pf")}</TableCell>
      <TableCell>{field("pts")}</TableCell>
      <TableCell>{field("plusMinus", { allowNeg: true })}</TableCell>
    </TableRow>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

const HEADERS = [
  "MIN",
  "FGM", "FGA", "FG%",
  "3PM", "3PA", "3P%",
  "FTM", "FTA", "FT%",
  "OREB", "DREB", "REB",
  "AST", "STL", "BLK", "TO", "PF", "PTS", "+/-",
];

export default function ManualEntryPage() {
  const { register, control, handleSubmit, formState: { errors, isSubmitSuccessful, isSubmitting } } =
    useForm<FormValues>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        players: MOCK_PLAYERS.map(() => ({})),
      },
    });

  async function onSubmit(data: FormValues) {
    const body = {
      players: MOCK_PLAYERS.map((player, i) => ({
        id: player.id,
        name: player.name,
        number: player.number,
        position: player.position,
        stats: data.players[i],
      })),
    };

    console.log("POST /api/games/stats");
    console.log("Body:", JSON.stringify(body, null, 2));

    await new Promise((res) => setTimeout(res, 500));

    console.log("Response: 200 OK");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight">Manual Stat Entry</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Percentages and totals calculate automatically. Red inputs indicate invalid values.
          </p>
        </div>
        <Button
          type="submit"
          form="stat-form"
          disabled={isSubmitting || isSubmitSuccessful}
          className={cn("shrink-0", isSubmitSuccessful && "bg-green-600 hover:bg-green-600 text-white")}
        >
          {isSubmitSuccessful ? "✓ Stats Saved" : "Save Stats"}
        </Button>
      </div>

      <form id="stat-form" onSubmit={handleSubmit(onSubmit)}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Player</TableHead>
              {HEADERS.map((h) => (
                <TableHead key={h} className="text-center">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_PLAYERS.map((player, i) => (
              <PlayerRow
                key={player.id}
                player={player}
                index={i}
                register={register}
                control={control}
                errors={errors}
              />
            ))}
          </TableBody>
        </Table>
      </form>
    </div>
  );
}
