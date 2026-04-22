"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type PlayerStat = {
  name: string;
  number: number;
  position: string;
  min: number;
  fgm: number; fga: number;
  tpm: number; tpa: number;
  ftm: number; fta: number;
  oreb: number; dreb: number;
  ast: number; stl: number; blk: number;
  to: number; pf: number;
  pts: number; plusMinus: number;
};

type StatEntry = {
  id: string;
  team: string;
  opponent: string;
  result: "W" | "L";
  score: { team: number; opponent: number };
  date: string;
  type: "manual" | "photo";
  players?: PlayerStat[];
};

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const TEAM = "Riverside Raptors";

const MOCK_ENTRIES: StatEntry[] = [
  {
    id: "ENT-001",
    team: TEAM,
    opponent: "Lakeside Lions",
    result: "W",
    score: { team: 112, opponent: 98 },
    date: "2026-04-18",
    type: "manual",
    players: [
      { name: "Marcus Thompson",   number: 3,  position: "PG", min: 34, fgm: 9,  fga: 18, tpm: 3, tpa: 7,  ftm: 4, fta: 5,  oreb: 1, dreb: 3,  ast: 8,  stl: 2, blk: 0, to: 3, pf: 2, pts: 25, plusMinus: 14 },
      { name: "Devon Carter",      number: 11, position: "SG", min: 30, fgm: 6,  fga: 13, tpm: 2, tpa: 5,  ftm: 2, fta: 2,  oreb: 0, dreb: 2,  ast: 3,  stl: 1, blk: 0, to: 1, pf: 3, pts: 16, plusMinus: 8  },
      { name: "Jaylen Brooks",     number: 23, position: "SF", min: 32, fgm: 5,  fga: 10, tpm: 1, tpa: 3,  ftm: 3, fta: 4,  oreb: 2, dreb: 5,  ast: 2,  stl: 1, blk: 1, to: 2, pf: 2, pts: 14, plusMinus: 6  },
      { name: "Malik Washington",  number: 34, position: "PF", min: 28, fgm: 7,  fga: 12, tpm: 0, tpa: 0,  ftm: 4, fta: 6,  oreb: 3, dreb: 7,  ast: 1,  stl: 0, blk: 3, to: 1, pf: 4, pts: 18, plusMinus: 10 },
      { name: "Darius Hill",       number: 42, position: "C",  min: 26, fgm: 5,  fga: 8,  tpm: 0, tpa: 0,  ftm: 5, fta: 6,  oreb: 4, dreb: 8,  ast: 1,  stl: 0, blk: 4, to: 2, pf: 3, pts: 15, plusMinus: 12 },
      { name: "Rasheed Monroe",    number: 7,  position: "G",  min: 18, fgm: 2,  fga: 5,  tpm: 0, tpa: 2,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 4,  stl: 1, blk: 0, to: 1, pf: 1, pts: 4,  plusMinus: 2  },
      { name: "Tremaine Cole",     number: 15, position: "F",  min: 16, fgm: 3,  fga: 6,  tpm: 1, tpa: 2,  ftm: 0, fta: 0,  oreb: 1, dreb: 2,  ast: 0,  stl: 0, blk: 1, to: 0, pf: 2, pts: 7,  plusMinus: 4  },
      { name: "Xavier Lewis",      number: 0,  position: "G",  min: 12, fgm: 2,  fga: 4,  tpm: 1, tpa: 2,  ftm: 1, fta: 2,  oreb: 0, dreb: 1,  ast: 2,  stl: 1, blk: 0, to: 1, pf: 1, pts: 6,  plusMinus: -2 },
      { name: "Jordan Price",      number: 25, position: "F",  min: 10, fgm: 2,  fga: 3,  tpm: 0, tpa: 1,  ftm: 0, fta: 0,  oreb: 1, dreb: 0,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 1, pts: 4,  plusMinus: 0  },
      { name: "Isaiah Grant",      number: 1,  position: "G",  min: 14, fgm: 1,  fga: 4,  tpm: 1, tpa: 3,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 3,  stl: 0, blk: 0, to: 1, pf: 1, pts: 3,  plusMinus: -2 },
    ],
  },
  {
    id: "ENT-002",
    team: TEAM,
    opponent: "Northgate Knights",
    result: "L",
    score: { team: 94, opponent: 101 },
    date: "2026-04-14",
    type: "photo",
  },
  {
    id: "ENT-003",
    team: TEAM,
    opponent: "Eastview Eagles",
    result: "W",
    score: { team: 88, opponent: 79 },
    date: "2026-04-10",
    type: "manual",
    players: [
      { name: "Marcus Thompson",   number: 3,  position: "PG", min: 36, fgm: 8,  fga: 17, tpm: 2, tpa: 6,  ftm: 5, fta: 6,  oreb: 0, dreb: 4,  ast: 9,  stl: 3, blk: 0, to: 2, pf: 1, pts: 23, plusMinus: 11 },
      { name: "Devon Carter",      number: 11, position: "SG", min: 28, fgm: 4,  fga: 10, tpm: 1, tpa: 4,  ftm: 0, fta: 0,  oreb: 0, dreb: 2,  ast: 2,  stl: 2, blk: 0, to: 2, pf: 2, pts: 9,  plusMinus: 6  },
      { name: "Jaylen Brooks",     number: 23, position: "SF", min: 30, fgm: 6,  fga: 11, tpm: 2, tpa: 4,  ftm: 1, fta: 2,  oreb: 1, dreb: 4,  ast: 3,  stl: 0, blk: 2, to: 1, pf: 3, pts: 15, plusMinus: 9  },
      { name: "Malik Washington",  number: 34, position: "PF", min: 32, fgm: 6,  fga: 10, tpm: 0, tpa: 1,  ftm: 2, fta: 3,  oreb: 4, dreb: 6,  ast: 2,  stl: 1, blk: 2, to: 3, pf: 4, pts: 14, plusMinus: 7  },
      { name: "Darius Hill",       number: 42, position: "C",  min: 24, fgm: 4,  fga: 7,  tpm: 0, tpa: 0,  ftm: 3, fta: 4,  oreb: 3, dreb: 7,  ast: 0,  stl: 0, blk: 3, to: 1, pf: 2, pts: 11, plusMinus: 8  },
      { name: "Rasheed Monroe",    number: 7,  position: "G",  min: 20, fgm: 3,  fga: 6,  tpm: 1, tpa: 2,  ftm: 2, fta: 2,  oreb: 0, dreb: 2,  ast: 5,  stl: 1, blk: 0, to: 2, pf: 2, pts: 9,  plusMinus: 3  },
      { name: "Tremaine Cole",     number: 15, position: "F",  min: 10, fgm: 1,  fga: 3,  tpm: 0, tpa: 1,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 1, pts: 2,  plusMinus: -1 },
      { name: "Xavier Lewis",      number: 0,  position: "G",  min: 8,  fgm: 1,  fga: 2,  tpm: 1, tpa: 1,  ftm: 0, fta: 0,  oreb: 0, dreb: 0,  ast: 1,  stl: 0, blk: 0, to: 0, pf: 0, pts: 3,  plusMinus: 2  },
      { name: "Jordan Price",      number: 25, position: "F",  min: 0,  fgm: 0,  fga: 0,  tpm: 0, tpa: 0,  ftm: 0, fta: 0,  oreb: 0, dreb: 0,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 0, pts: 0,  plusMinus: 0  },
      { name: "Isaiah Grant",      number: 1,  position: "G",  min: 12, fgm: 1,  fga: 3,  tpm: 0, tpa: 2,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 2,  stl: 1, blk: 0, to: 0, pf: 1, pts: 2,  plusMinus: 0  },
    ],
  },
  {
    id: "ENT-004",
    team: TEAM,
    opponent: "Westfield Wolves",
    result: "W",
    score: { team: 105, opponent: 97 },
    date: "2026-04-07",
    type: "photo",
  },
  {
    id: "ENT-005",
    team: TEAM,
    opponent: "Summit Storm",
    result: "L",
    score: { team: 78, opponent: 85 },
    date: "2026-04-03",
    type: "manual",
    players: [
      { name: "Marcus Thompson",   number: 3,  position: "PG", min: 32, fgm: 5,  fga: 15, tpm: 1, tpa: 5,  ftm: 2, fta: 3,  oreb: 0, dreb: 3,  ast: 6,  stl: 1, blk: 0, to: 4, pf: 3, pts: 13, plusMinus: -8 },
      { name: "Devon Carter",      number: 11, position: "SG", min: 26, fgm: 3,  fga: 9,  tpm: 1, tpa: 3,  ftm: 1, fta: 1,  oreb: 0, dreb: 1,  ast: 2,  stl: 0, blk: 0, to: 2, pf: 2, pts: 8,  plusMinus: -5 },
      { name: "Jaylen Brooks",     number: 23, position: "SF", min: 28, fgm: 4,  fga: 10, tpm: 1, tpa: 3,  ftm: 0, fta: 1,  oreb: 1, dreb: 3,  ast: 1,  stl: 1, blk: 1, to: 1, pf: 4, pts: 9,  plusMinus: -3 },
      { name: "Malik Washington",  number: 34, position: "PF", min: 30, fgm: 5,  fga: 9,  tpm: 0, tpa: 0,  ftm: 3, fta: 5,  oreb: 2, dreb: 5,  ast: 1,  stl: 0, blk: 2, to: 2, pf: 3, pts: 13, plusMinus: -4 },
      { name: "Darius Hill",       number: 42, position: "C",  min: 22, fgm: 4,  fga: 7,  tpm: 0, tpa: 0,  ftm: 4, fta: 5,  oreb: 3, dreb: 6,  ast: 0,  stl: 0, blk: 2, to: 1, pf: 4, pts: 12, plusMinus: -2 },
      { name: "Rasheed Monroe",    number: 7,  position: "G",  min: 16, fgm: 2,  fga: 5,  tpm: 0, tpa: 2,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 3,  stl: 0, blk: 0, to: 1, pf: 1, pts: 4,  plusMinus: -6 },
      { name: "Tremaine Cole",     number: 15, position: "F",  min: 14, fgm: 2,  fga: 4,  tpm: 1, tpa: 2,  ftm: 1, fta: 1,  oreb: 1, dreb: 1,  ast: 1,  stl: 0, blk: 0, to: 0, pf: 1, pts: 6,  plusMinus: 2  },
      { name: "Xavier Lewis",      number: 0,  position: "G",  min: 14, fgm: 2,  fga: 5,  tpm: 1, tpa: 3,  ftm: 1, fta: 2,  oreb: 0, dreb: 1,  ast: 2,  stl: 1, blk: 0, to: 1, pf: 2, pts: 6,  plusMinus: -1 },
      { name: "Jordan Price",      number: 25, position: "F",  min: 10, fgm: 2,  fga: 3,  tpm: 0, tpa: 0,  ftm: 0, fta: 0,  oreb: 1, dreb: 1,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 1, pts: 4,  plusMinus: 0  },
      { name: "Isaiah Grant",      number: 1,  position: "G",  min: 8,  fgm: 1,  fga: 2,  tpm: 0, tpa: 1,  ftm: 0, fta: 0,  oreb: 0, dreb: 0,  ast: 1,  stl: 0, blk: 0, to: 0, pf: 1, pts: 3,  plusMinus: -2 },
    ],
  },
  {
    id: "ENT-006",
    team: TEAM,
    opponent: "Pinecrest Panthers",
    result: "W",
    score: { team: 99, opponent: 88 },
    date: "2026-03-29",
    type: "photo",
  },
  {
    id: "ENT-007",
    team: TEAM,
    opponent: "Bayside Bulls",
    result: "L",
    score: { team: 81, opponent: 90 },
    date: "2026-03-25",
    type: "manual",
    players: [
      { name: "Marcus Thompson",   number: 3,  position: "PG", min: 38, fgm: 7,  fga: 16, tpm: 2, tpa: 6,  ftm: 3, fta: 4,  oreb: 0, dreb: 4,  ast: 10, stl: 2, blk: 0, to: 5, pf: 2, pts: 19, plusMinus: -6 },
      { name: "Devon Carter",      number: 11, position: "SG", min: 30, fgm: 5,  fga: 12, tpm: 2, tpa: 5,  ftm: 1, fta: 2,  oreb: 0, dreb: 2,  ast: 3,  stl: 1, blk: 0, to: 2, pf: 3, pts: 13, plusMinus: -4 },
      { name: "Jaylen Brooks",     number: 23, position: "SF", min: 32, fgm: 4,  fga: 11, tpm: 0, tpa: 2,  ftm: 2, fta: 3,  oreb: 1, dreb: 4,  ast: 2,  stl: 0, blk: 1, to: 1, pf: 3, pts: 10, plusMinus: -9 },
      { name: "Malik Washington",  number: 34, position: "PF", min: 26, fgm: 4,  fga: 9,  tpm: 0, tpa: 0,  ftm: 5, fta: 6,  oreb: 2, dreb: 5,  ast: 1,  stl: 0, blk: 1, to: 2, pf: 5, pts: 13, plusMinus: -3 },
      { name: "Darius Hill",       number: 42, position: "C",  min: 20, fgm: 3,  fga: 5,  tpm: 0, tpa: 0,  ftm: 2, fta: 3,  oreb: 3, dreb: 5,  ast: 0,  stl: 0, blk: 3, to: 2, pf: 4, pts: 8,  plusMinus: 2  },
      { name: "Rasheed Monroe",    number: 7,  position: "G",  min: 20, fgm: 2,  fga: 4,  tpm: 1, tpa: 2,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 4,  stl: 1, blk: 0, to: 2, pf: 1, pts: 5,  plusMinus: -2 },
      { name: "Tremaine Cole",     number: 15, position: "F",  min: 12, fgm: 2,  fga: 4,  tpm: 1, tpa: 2,  ftm: 1, fta: 1,  oreb: 0, dreb: 1,  ast: 0,  stl: 1, blk: 0, to: 0, pf: 0, pts: 6,  plusMinus: 1  },
      { name: "Xavier Lewis",      number: 0,  position: "G",  min: 10, fgm: 1,  fga: 3,  tpm: 0, tpa: 2,  ftm: 0, fta: 0,  oreb: 0, dreb: 1,  ast: 1,  stl: 0, blk: 0, to: 1, pf: 1, pts: 2,  plusMinus: -3 },
      { name: "Jordan Price",      number: 25, position: "F",  min: 8,  fgm: 1,  fga: 2,  tpm: 0, tpa: 1,  ftm: 0, fta: 0,  oreb: 1, dreb: 0,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 1, pts: 2,  plusMinus: 0  },
      { name: "Isaiah Grant",      number: 1,  position: "G",  min: 4,  fgm: 1,  fga: 1,  tpm: 1, tpa: 1,  ftm: 0, fta: 0,  oreb: 0, dreb: 0,  ast: 0,  stl: 0, blk: 0, to: 0, pf: 0, pts: 3,  plusMinus: 1  },
    ],
  },
  {
    id: "ENT-008",
    team: TEAM,
    opponent: "Crestwood Cobras",
    result: "W",
    score: { team: 117, opponent: 104 },
    date: "2026-03-21",
    type: "photo",
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function pct(made: number, att: number) {
  if (att === 0) return "—";
  return ((made / att) * 100).toFixed(1) + "%";
}

// ---------------------------------------------------------------------------
// Detail dialog — manual entry player stats
// ---------------------------------------------------------------------------

function ManualDetail({ players }: { players: PlayerStat[] }) {
  return (
    <div className="overflow-x-auto">
      <Table className="text-xs">
        <TableHeader>
          <TableRow>
            <TableHead className="whitespace-nowrap">Player</TableHead>
            <TableHead className="text-center">MIN</TableHead>
            <TableHead className="text-center">FG</TableHead>
            <TableHead className="text-center">FG%</TableHead>
            <TableHead className="text-center">3PT</TableHead>
            <TableHead className="text-center">3P%</TableHead>
            <TableHead className="text-center">FT</TableHead>
            <TableHead className="text-center">FT%</TableHead>
            <TableHead className="text-center">REB</TableHead>
            <TableHead className="text-center">AST</TableHead>
            <TableHead className="text-center">STL</TableHead>
            <TableHead className="text-center">BLK</TableHead>
            <TableHead className="text-center">TO</TableHead>
            <TableHead className="text-center">PF</TableHead>
            <TableHead className="text-center">PTS</TableHead>
            <TableHead className="text-center">+/-</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((p) => (
            <TableRow key={p.number}>
              <TableCell className="whitespace-nowrap font-medium">
                <span className="text-muted-foreground mr-1.5">{p.number}</span>
                {p.name}
                <span className="ml-1 text-muted-foreground">{p.position}</span>
              </TableCell>
              <TableCell className="text-center">{p.min}</TableCell>
              <TableCell className="text-center">{p.fgm}/{p.fga}</TableCell>
              <TableCell className="text-center">{pct(p.fgm, p.fga)}</TableCell>
              <TableCell className="text-center">{p.tpm}/{p.tpa}</TableCell>
              <TableCell className="text-center">{pct(p.tpm, p.tpa)}</TableCell>
              <TableCell className="text-center">{p.ftm}/{p.fta}</TableCell>
              <TableCell className="text-center">{pct(p.ftm, p.fta)}</TableCell>
              <TableCell className="text-center">{p.oreb + p.dreb}</TableCell>
              <TableCell className="text-center">{p.ast}</TableCell>
              <TableCell className="text-center">{p.stl}</TableCell>
              <TableCell className="text-center">{p.blk}</TableCell>
              <TableCell className="text-center">{p.to}</TableCell>
              <TableCell className="text-center">{p.pf}</TableCell>
              <TableCell className="text-center font-semibold">{p.pts}</TableCell>
              <TableCell className="text-center">{p.plusMinus > 0 ? `+${p.plusMinus}` : p.plusMinus}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function PhotoDetail() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/30 py-16">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <p className="text-sm text-muted-foreground">Photo stat sheet</p>
      <p className="text-xs text-muted-foreground/60">Image upload not yet implemented</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function RawStatsPage() {
  const [selected, setSelected] = useState<StatEntry | null>(null);

  const wins  = MOCK_ENTRIES.filter((e) => e.result === "W").length;
  const losses = MOCK_ENTRIES.filter((e) => e.result === "L").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Raw Stats</h1>
        <p className="text-sm text-muted-foreground mt-0.5">All submitted game stat entries for {TEAM}.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Games</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold">{MOCK_ENTRIES.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Wins</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold">{wins}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Losses</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold">{losses}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Win Rate</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold">{((wins / MOCK_ENTRIES.length) * 100).toFixed(0)}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Entry table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Opponent</TableHead>
            <TableHead>Result</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Type</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {MOCK_ENTRIES.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{entry.id}</TableCell>
              <TableCell className="whitespace-nowrap">{fmtDate(entry.date)}</TableCell>
              <TableCell className="font-medium">{entry.opponent}</TableCell>
              <TableCell>
                <Badge variant={entry.result === "W" ? "default" : "destructive"}>
                  {entry.result === "W" ? "Win" : "Loss"}
                </Badge>
              </TableCell>
              <TableCell className="font-mono tabular-nums">
                {entry.score.team}–{entry.score.opponent}
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  {entry.type === "manual" ? "Manual" : "Photo"}
                </Badge>
              </TableCell>
              <TableCell>
                <Button variant="ghost" size="sm" onClick={() => setSelected(entry)}>
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className={cn("max-h-[80vh] overflow-y-auto", selected?.type === "manual" && "!w-[95vw] !max-w-[95vw]")}>
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-3">
                  <DialogTitle>
                    {selected.team} vs {selected.opponent}
                  </DialogTitle>
                  <Badge variant={selected.result === "W" ? "default" : "destructive"}>
                    {selected.result === "W" ? "Win" : "Loss"}
                  </Badge>
                  <span className="font-mono text-sm text-muted-foreground">
                    {selected.score.team}–{selected.score.opponent}
                  </span>
                  <span className="text-sm text-muted-foreground">{fmtDate(selected.date)}</span>
                  <Badge variant="outline">{selected.type === "manual" ? "Manual Entry" : "Photo Entry"}</Badge>
                </div>
              </DialogHeader>

              <div className="mt-2">
                {selected.type === "manual" && selected.players
                  ? <ManualDetail players={selected.players} />
                  : <PhotoDetail />
                }
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
