import React from "react";
import { Series } from "remotion";
import { Debut, Humilde, Nueve, OrigenA, OrigenB, Pacquiao, Siete, TitleCard } from "./ScenesA";
import { DoceXTres, Garden, Mentor, Pegada, PrimerTitulo, SecretoA, SecretoB, SecretoC, SietePesos, Taylor, TesisA, TesisB, Zurda } from "./ScenesB";
import { s } from "./theme";

type SceneDef = { name: string; sec: number; C: React.FC<{ dur: number }> };

export const SCENES: SceneDef[] = [
  { name: "01 Hook", sec: 3, C: ({ dur }) => <TitleCard dur={dur} mode="full" /> },
  { name: "02 Origen A", sec: 4.5, C: OrigenA },
  { name: "03 Origen B", sec: 5.5, C: OrigenB },
  { name: "04 Debut", sec: 5, C: Debut },
  { name: "05 Siete divisiones", sec: 5, C: Siete },
  { name: "06 Nueve titulos", sec: 4, C: Nueve },
  { name: "07 Pacquiao", sec: 6, C: Pacquiao },
  { name: "08 Pasado humilde", sec: 4.5, C: Humilde },
  { name: "09 Mentor", sec: 5, C: Mentor },
  { name: "10 Zurda", sec: 5, C: Zurda },
  { name: "11 Pegada", sec: 5.5, C: Pegada },
  { name: "12 Siete pesos", sec: 6, C: SietePesos },
  { name: "13 Primer titulo", sec: 5, C: PrimerTitulo },
  { name: "14 Garden", sec: 5, C: Garden },
  { name: "15 Taylor", sec: 5.5, C: Taylor },
  { name: "16 12x3", sec: 7.5, C: DoceXTres },
  { name: "17 Secreto A", sec: 3.5, C: SecretoA },
  { name: "18 Secreto B", sec: 5, C: SecretoB },
  { name: "19 Secreto C", sec: 6.5, C: SecretoC },
  { name: "20 Tesis A", sec: 4, C: TesisA },
  { name: "21 Tesis B", sec: 5.5, C: TesisB },
  { name: "22 Final loop", sec: 3, C: ({ dur }) => <TitleCard dur={dur} mode="static" /> },
];

export const TOTAL_FRAMES = SCENES.reduce((a, sc) => a + s(sc.sec), 0);

export const Serrano: React.FC = () => (
  <Series>
    {SCENES.map(({ name, sec, C }) => (
      <Series.Sequence key={name} name={name} durationInFrames={s(sec)}>
        <C dur={s(sec)} />
      </Series.Sequence>
    ))}
  </Series>
);
