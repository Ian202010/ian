import { Composition, Folder, Still } from "remotion";
import { Avatar } from "./Avatar/Avatar";
import { ReelFrame } from "./Reels/ReelFrame";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { TopTikTok } from "./TopTikTok/TopTikTok";
import { ONE_PERCENT_SECONDS, OnePercent } from "./OnePercent/OnePercent";
import { LAW1_SECONDS, Law1 } from "./Law1/Law1";
import { LAW2_SECONDS, Law2 } from "./Law2/Law2";
import { LAW3_SECONDS, Law3 } from "./Law3/Law3";
import { LAW4_SECONDS, Law4 } from "./Laws/Law4";
import { LAW5_SECONDS, Law5 } from "./Laws/Law5";
import { LAW6_SECONDS, Law6 } from "./Laws/Law6";
import { LAW7_SECONDS, Law7 } from "./Laws/Law7";
import { LAW8_SECONDS, Law8 } from "./Laws/Law8";
import { LAW9_SECONDS, Law9 } from "./Laws/Law9";
import { LAW10_SECONDS, Law10 } from "./Laws/Law10";
import { LAW11_SECONDS, Law11 } from "./Laws/Law11";
import { LAW12_SECONDS, Law12 } from "./Laws/Law12";
import { LAW13_SECONDS, Law13 } from "./Laws/Law13";
import { LAW14_SECONDS, Law14 } from "./Laws/Law14";
import { LAW15_SECONDS, Law15 } from "./Laws/Law15";
import { LAW16_SECONDS, Law16 } from "./Laws/Law16";
import { LAW17_SECONDS, Law17 } from "./Laws/Law17";
import { FEAR_SECONDS, FearVideo } from "./Laws/FearVideo";
import { REJECTION_SECONDS, RejectionVideo } from "./Laws/RejectionVideo";
import { Law1ES, LAW1_ES_SECONDS, Law3ES, LAW3_ES_SECONDS, Law5ES, LAW5_ES_SECONDS } from "./Spanish/Spanish";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RejectionIsPartOfTheRoad"
        component={RejectionVideo}
        durationInFrames={Math.round(REJECTION_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="FearIsJustAFeeling"
        component={FearVideo}
        durationInFrames={Math.round(FEAR_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law17Unpredictability"
        component={Law17}
        durationInFrames={Math.round(LAW17_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law16UseAbsence"
        component={Law16}
        durationInFrames={Math.round(LAW16_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law15CrushYourEnemy"
        component={Law15}
        durationInFrames={Math.round(LAW15_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law14PoseAsAFriend"
        component={Law14}
        durationInFrames={Math.round(LAW14_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law13AppealToSelfInterest"
        component={Law13}
        durationInFrames={Math.round(LAW13_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law12SelectiveHonesty"
        component={Law12}
        durationInFrames={Math.round(LAW12_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Folder name="Espanol">
        <Composition
        id="Ley1NuncaEclipsesAlMaestro"
        component={Law1ES}
        durationInFrames={Math.round(LAW1_ES_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
        <Composition
        id="Ley3OcultaTusIntenciones"
        component={Law3ES}
        durationInFrames={Math.round(LAW3_ES_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
        <Composition
        id="Ley5ProtegeTuReputacion"
        component={Law5ES}
        durationInFrames={Math.round(LAW5_ES_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      </Folder>
      <Composition
        id="Law11BeIndispensable"
        component={Law11}
        durationInFrames={Math.round(LAW11_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law4SayLessThanNecessary"
        component={Law4}
        durationInFrames={Math.round(LAW4_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law5GuardYourReputation"
        component={Law5}
        durationInFrames={Math.round(LAW5_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law6CourtAttention"
        component={Law6}
        durationInFrames={Math.round(LAW6_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law7TakeTheCredit"
        component={Law7}
        durationInFrames={Math.round(LAW7_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law8MakeThemComeToYou"
        component={Law8}
        durationInFrames={Math.round(LAW8_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law9WinThroughActions"
        component={Law9}
        durationInFrames={Math.round(LAW9_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law10Infection"
        component={Law10}
        durationInFrames={Math.round(LAW10_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law3ConcealYourIntentions"
        component={Law3}
        durationInFrames={Math.round(LAW3_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law2UseYourEnemies"
        component={Law2}
        durationInFrames={Math.round(LAW2_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="Law1NeverOutshineTheMaster"
        component={Law1}
        durationInFrames={Math.round(LAW1_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="OnePercent"
        component={OnePercent}
        durationInFrames={Math.round(ONE_PERCENT_SECONDS * 30)}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@powerdecoded4" }}
      />
      <Composition
        id="TopTikTok"
        component={TopTikTok}
        durationInFrames={810}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="Reels">
        <Still id="ReelFrame" component={ReelFrame} width={1080} height={1920} defaultProps={{ kicker: "THE 48 LAWS OF POWER", big: "LAW 1", title: "NEVER OUTSHINE THE MASTER", handle: "@powerdecoded4" }} />
      </Folder>
      <Folder name="ProfilePictures">
        <Still id="AvatarCrowned" component={Avatar} width={1080} height={1080} defaultProps={{ variant: "crowned" as const }} />
        <Still id="AvatarNumber" component={Avatar} width={1080} height={1080} defaultProps={{ variant: "number" as const }} />
        <Still id="AvatarSummit" component={Avatar} width={1080} height={1080} defaultProps={{ variant: "summit" as const }} />
      </Folder>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
