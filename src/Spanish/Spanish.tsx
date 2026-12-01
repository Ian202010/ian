import React from "react";
import { Law1, LAW1_SECONDS } from "../Law1/Law1";
import { LangProvider, makeWarp, WarpProvider } from "../Law2/kit2";
import { Law3, LAW3_SECONDS } from "../Law3/Law3";
import { Law5, LAW5_SECONDS } from "../Laws/Law5";

/*
 * Latin American Spanish versions. Each reuses the English animation, mapped onto
 * the Spanish voiceover with [englishSeconds, spanishSeconds] anchors measured from
 * the pauses in both recordings, and translates on-screen text via a dictionary.
 */

const COMMON: Record<string, string> = {
  "THE 48 LAWS OF POWER": "LAS 48 LEYES DEL PODER",
  "LAW": "LEY",
  "NEXT UP": "PRÓXIMAMENTE",
  "FOLLOW FOR MORE": "SÍGUEME PARA MÁS",
};

const ES1: Record<string, string> = { ...COMMON, ...{
  "NEVER OUTSHINE": "NUNCA ECLIPSES",
  "THE MASTER": "AL MAESTRO",
  "YOU RISE": "SUBES",
  "YOU FALL": "CAES",
  "ARRESTED": "ARRESTADO",
  "HE OUTSHONE": "ECLIPSÓ",
  "THE KING": "AL REY",
  "DON'T HIDE YOUR TALENT": "NO ESCONDAS TU TALENTO",
  "FINANCE MINISTER": "MINISTRO DE FINANZAS",
  "THE MOST EXTRAVAGANT PARTY IN FRANCE": "LA FIESTA MÁS EXTRAVAGANTE DE FRANCIA",
  "GUEST OF HONOR": "INVITADO DE HONOR",
  "KING LOUIS XIV": "EL REY LUIS XIV",
  "THE KING SMILED": "EL REY SONRIÓ",
  "PRISON · FOR LIFE": "PRISIÓN · DE POR VIDA",
  "HIS MISTAKE?": "¿SU ERROR?",
  "MOONS OF JUPITER": "LAS LUNAS DE JÚPITER",
  "A PLACE AT COURT": "UN PUESTO EN LA CORTE",
  "MAKE THEM SHINE": "HAZLOS BRILLAR",
  "THEY WANT TO FEEL SUPERIOR": "QUIEREN SENTIRSE SUPERIORES",
  "MAKE THEM LOOK BRILLIANT": "HAZLOS BRILLAR",
  "MAKE THEM FEEL INSECURE": "HAZLOS SENTIR INSEGUROS",
  "1661 · FRANCE": "1661 · FRANCIA",
  "3 WEEKS LATER": "3 SEMANAS DESPUÉS",
  "NAMED FOR THE MEDICI": "CON EL NOMBRE DE LOS MÉDICI",
  "AND RISE WITH THEM": "Y SUBE CON ELLOS",
} };
const ES3: Record<string, string> = { ...COMMON, ...{
  "CONCEAL YOUR": "OCULTA TUS",
  "INTENTIONS": "INTENCIONES",
  "NOBODY SAW IT COMING": "NADIE LO VIO VENIR",
  "AND WON.": "Y GANÓ.",
  "DON'T ANNOUNCE YOUR NEXT MOVE": "NO ANUNCIES TU PRÓXIMO MOVIMIENTO",
  "THEM": "ELLOS",
  "YOUR GOAL": "TU OBJETIVO",
  "PRUSSIA'S BIGGEST HAWK": "EL HALCÓN MÁS DURO DE PRUSIA",
  "EVERYONE EXPECTED WAR": "TODOS ESPERABAN LA GUERRA",
  "HE DEFENDED AUSTRIA": "DEFENDIÓ A AUSTRIA",
  "THE KING": "EL REY",
  "DIPLOMATIC POST": "PUESTO DIPLOMÁTICO",
  "THE VERY TOP": "LA CIMA",
  "PRUSSIA": "PRUSIA",
  "DECOY": "SEÑUELO",
  "THEY LOOK HERE": "ELLOS MIRAN AQUÍ",
  "YOUR REAL GOAL": "TU VERDADERO OBJETIVO",
  "THEY CAN BLOCK YOU": "PUEDEN BLOQUEARTE",
  "KEEP THEM GUESSING": "MANTENLOS ADIVINANDO",
  "WAR?": "¿GUERRA?",
  "PRUSSIA · 1850": "PRUSIA · 1850",
  "PEACE.": "PAZ.",
  "ENVOY": "ENVIADO",
  "AMBASSADOR": "EMBAJADOR",
  "PRIME MINISTER": "PRIMER MINISTRO",
} };
const ES5: Record<string, string> = { ...COMMON, ...{
  "HE RETREATED.": "SE RETIRÓ.",
  "REPUTATION": "REPUTACIÓN",
  "BUILD IT RIGHT, AND IT WINS BATTLES FOR YOU": "CONSTRÚYELA BIEN Y GANARÁ BATALLAS POR TI",
  "ONLY A HANDFUL OF SOLDIERS": "SOLO UN PUÑADO DE SOLDADOS",
  "A HUGE ARMY": "UN ENORME EJÉRCITO",
  "GATES OPEN": "PUERTAS ABIERTAS",
  "…AND CALMLY PLAYED MUSIC": "…Y TOCÓ MÚSICA CON CALMA",
  "THE GENERAL KNEW HIS REPUTATION": "EL GENERAL CONOCÍA SU REPUTACIÓN",
  "YOUR REPUTATION ENTERS FIRST": "TU REPUTACIÓN ENTRA PRIMERO",
  "THE THREE KINGDOMS · CHINA": "LOS TRES REINOS · CHINA",
  "A TRAP?": "¿UNA TRAMPA?",
  "AMBUSH!": "¡EMBOSCADA!",
  "GUARD YOUR REPUTATION": "PROTEGE TU REPUTACIÓN",
  "WITH YOUR LIFE": "CON TU VIDA",
  "A REPUTATION DID WHAT": "UNA REPUTACIÓN LOGRÓ",
  "AN ARMY COULDN'T": "LO QUE UN EJÉRCITO NO PUDO",
  "PROTECT YOUR NAME": "PROTEGE TU NOMBRE",
  "NEVER LET IT SLIP": "NUNCA DEJES QUE SE MANCHE",
  "AND IT WILL FIGHT FOR YOU": "Y LUCHARÁ POR TI",
} };

const W1 = makeWarp([[0.0, 0.0], [1.644, 2.1], [2.354, 2.61], [3.203, 3.807], [3.789, 4.174], [5.433, 6.141], [6.706, 7.256], [8.962, 10.681], [9.611, 11.043], [10.738, 11.863], [11.268, 12.454], [12.036, 13.194], [12.681, 13.573], [13.876, 15.038], [14.44, 15.48], [14.98, 16.244], [16.214, 17.158], [24.19, 25.89], [25.411, 27.249], [26.984, 29.14], [28.148, 30.12], [29.86, 32.06], [30.561, 32.499], [31.369, 33.681], [31.892, 34.13], [32.848, 35.368], [33.414, 35.724], [35.279, 37.648], [36.059, 38.524], [36.683, 39.072], [37.194, 39.444], [39.016, 41.483], [39.965, 42.481], [41.84, 44.346], [48.934, 52.199], [49.792, 53.086], [53.977, 58.185], [54.999, 59.418], [55.95, 60.277], [56.587, 61.164], [56.906, 61.508], [57.677, 62.24], [58.183, 62.579], [59.167, 63.791]]);
const W3 = makeWarp([[0.0, 0.0], [1.672, 1.944], [2.288, 2.419], [3.217, 3.775], [3.808, 4.207], [5.382, 5.902], [6.486, 7.085], [9.651, 10.528], [10.936, 12.357], [12.254, 13.723], [13.373, 14.705], [18.231, 20.648], [20.697, 23.357], [21.661, 24.372], [25.352, 28.297], [27.023, 30.064], [28.119, 31.164], [29.189, 32.216], [31.915, 35.142], [34.904, 37.829], [35.809, 38.828], [40.614, 44.088], [41.135, 44.556], [42.155, 45.552], [43.693, 48.131], [44.248, 48.515], [44.996, 49.715], [45.584, 50.094], [46.768, 51.593], [47.146, 51.943], [48.769, 54.507], [49.812, 55.48], [50.54, 56.359], [50.852, 56.752], [51.544, 57.481], [52.18, 57.894], [53.081, 59.089]]);
const W5 = makeWarp([[0.0, 0.0], [1.821, 2.063], [2.527, 2.52], [3.47, 3.873], [4.162, 4.37], [6.348, 6.656], [7.609, 7.88], [10.225, 10.676], [10.908, 11.257], [11.569, 12.261], [12.117, 12.759], [13.379, 14.184], [14.592, 15.27], [21.805, 23.779], [23.749, 26.171], [24.666, 27.238], [25.538, 28.11], [25.877, 28.454], [26.954, 29.561], [27.378, 29.935], [28.288, 31.239], [28.766, 31.652], [30.132, 33.29], [31.148, 34.389], [34.248, 38.367], [34.728, 38.73], [36.136, 40.73], [36.588, 41.28], [37.269, 41.883], [38.178, 42.931], [40.718, 46.3], [41.5, 47.168], [42.489, 48.709], [42.996, 49.082], [44.029, 50.579], [44.437, 51.026], [45.541, 51.95], [46.389, 52.855], [48.762, 55.257], [49.711, 56.529]]);

export const LAW1_ES_SECONDS = W1.toLocal(LAW1_SECONDS);
export const LAW3_ES_SECONDS = W3.toLocal(LAW3_SECONDS);
export const LAW5_ES_SECONDS = W5.toLocal(LAW5_SECONDS);

export const Law1ES: React.FC<{ handle: string }> = ({ handle }) => (
  <LangProvider value={ES1}>
    <WarpProvider value={W1}>
      <Law1 handle={handle} voiceover="es1-voiceover.mp3" />
    </WarpProvider>
  </LangProvider>
);

export const Law3ES: React.FC<{ handle: string }> = ({ handle }) => (
  <LangProvider value={ES3}>
    <WarpProvider value={W3}>
      <Law3 handle={handle} voiceover="es3-voiceover.mp3" />
    </WarpProvider>
  </LangProvider>
);

export const Law5ES: React.FC<{ handle: string }> = ({ handle }) => (
  <LangProvider value={ES5}>
    <WarpProvider value={W5}>
      <Law5 handle={handle} voiceover="es5-voiceover.mp3" />
    </WarpProvider>
  </LangProvider>
);
