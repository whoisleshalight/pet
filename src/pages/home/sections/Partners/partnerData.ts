import roundedWordmark from "./assets/rounded-wordmark.svg";
import foundation from "./assets/foundation.svg";
import loopWordmark from "./assets/loop-wordmark.svg";
import circularMark from "./assets/circular-mark.svg";
import spiralMark from "./assets/spiral-mark.svg";
import handwrittenWordmark from "./assets/handwritten-wordmark.svg";
import interlockingMark from "./assets/interlocking-mark.svg";
import ipsumWordmark from "./assets/ipsum-wordmark.svg";
import stripedWordmark from "./assets/striped-wordmark.svg";
import petalMark from "./assets/petal-mark.svg";
import rainbowWordmark from "./assets/rainbow-wordmark.svg";
import ribbonMark from "./assets/ribbon-mark.svg";

interface Partner {
  id: string;
  name: string;
  image: string;
}

export const partners: Partner[] = [
  {
    id: "rounded-wordmark",
    name: "Logoipsum — rounded wordmark",
    image: roundedWordmark,
  },
  {
    id: "foundation",
    name: "Logoipsum Foundation",
    image: foundation,
  },
  {
    id: "loop-wordmark",
    name: "Logo — loop wordmark",
    image: loopWordmark,
  },
  {
    id: "circular-mark",
    name: "Logoipsum — circular mark",
    image: circularMark,
  },
  {
    id: "spiral-mark",
    name: "Logoipsum — spiral mark",
    image: spiralMark,
  },
  {
    id: "handwritten-wordmark",
    name: "Logo Ipsum — handwritten wordmark",
    image: handwrittenWordmark,
  },
  {
    id: "interlocking-mark",
    name: "Logoipsum — interlocking mark",
    image: interlockingMark,
  },
  {
    id: "ipsum-wordmark",
    name: "Ipsum",
    image: ipsumWordmark,
  },
  {
    id: "striped-wordmark",
    name: "Ipsum — striped wordmark",
    image: stripedWordmark,
  },
  {
    id: "petal-mark",
    name: "Logoipsum — petal mark",
    image: petalMark,
  },
  {
    id: "rainbow-wordmark",
    name: "Logo Ipsum — rainbow wordmark",
    image: rainbowWordmark,
  },
  {
    id: "ribbon-mark",
    name: "Logoipsum — ribbon mark",
    image: ribbonMark,
  },
];
