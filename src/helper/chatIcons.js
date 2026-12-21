// Chat Icons
import { CiChat1 } from "react-icons/ci";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { VscRobot } from "react-icons/vsc";
import { BsChatDots, BsChatText } from "react-icons/bs";
import { RiChatVoiceAiLine, RiSendPlaneLine } from "react-icons/ri";
import { GrChat } from "react-icons/gr";


// Send Icons;
import { BsSend } from "react-icons/bs";
import { BsSendFill } from "react-icons/bs";
import { BiMailSend } from "react-icons/bi";
import { BsSendCheck } from "react-icons/bs";
import { RiCheckDoubleLine } from "react-icons/ri";
import { MdSubdirectoryArrowLeft } from "react-icons/md";



const chatIcons = [
    {
        icon: CiChat1,
        value: 'chat-icon-1',
    },
    {
        icon: IoChatboxEllipsesOutline,
        value: 'chat-icon-2',
    },
    {
        icon: VscRobot,
        value: 'chat-icon-3',
    },
    {
        icon: BsChatDots,
        value: 'chat-icon-4',
    },
    {
        icon: BsChatText,
        value: 'chat-icon-5',
    },
    {
        icon: RiChatVoiceAiLine,
        value: 'chat-icon-6',
    },
    {
        icon: GrChat,
        value: 'chat-icon-7',
    },
];

const sendIcons = [
    {
        icon: BsSend,
        value: 'send-icon-1',
    },
    {
        icon: BsSendFill,
        value: 'send-icon-2',
    },
    {
        icon: BiMailSend,
        value: 'send-icon-3',
    },
    {
        icon: BsSendCheck,
        value: 'send-icon-4',
    },
    {
        icon: RiCheckDoubleLine,
        value: 'send-icon-5',
    },
    {
        icon: MdSubdirectoryArrowLeft,
        value: 'send-icon-6',
    },
]


export {
    chatIcons, sendIcons
};