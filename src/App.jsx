import { chatIcons, sendIcons } from './helper/chatIcons';
import React, { useEffect, useRef, useState } from 'react';
import { BsChatLeft } from "react-icons/bs";
import { BsRobot } from "react-icons/bs";
import { FaCircle, FaWhatsapp } from "react-icons/fa6";
import { MdCall, MdClose } from "react-icons/md";
import { IoSendSharp } from "react-icons/io5";
import BotMarkdown from "./components/BotMarkdown";
import ContantInfoBubble from "./components/ContantInfoBubble";
import { motion } from "motion/react";
import DynamicInfoTable from './components/DynamicInfoTable';
import DynamicForm from './components/DynamicForm'
import gemini from './assets/gemini.svg';
import { isBase64 } from './helper/isBase64';
import { IoIosMail } from 'react-icons/io';
import { LuMaximize2 } from "react-icons/lu";
import { MdOutlineCloseFullscreen } from "react-icons/md";
import { v4 as uuidv4 } from 'uuid';
import useLiveChat from './useLiveChat';
import MasterSearch from './MasterSearch';




const App = () => {
	const [isValidOrigin, setIsValidOrigin] = useState(false);
	const [chatOpen, setChatOpen] = useState(false);
	const [loading, setLoading] = useState(false);
	const apiKey = window.__CRAWLBOT_KEY__;
	const [chatId] = useState(() => {
		const storageKey = 'chat_bot_id:' + apiKey;
		const savedChatId = sessionStorage.getItem(storageKey);

		if (savedChatId) {
			return savedChatId;
		}

		const newChatId = uuidv4();
		sessionStorage.setItem(storageKey, newChatId);
		return newChatId;
	});
	const [chats, setChats] = useState(() => {
		const savedChats = sessionStorage.getItem(chatId);
		if (savedChats) {
			return JSON.parse(savedChats);
		}

		return [{ type: "system", chat: "" }];
	});
	const live = useLiveChat(chatId, setChats);
	const [query, setQuery] = useState('');
	const chatBodyRef = useRef(null);
	const [settings, setSettings] = useState({});
	const LauncherIcon = chatIcons.find(i => i.value === settings?.launcher_button_icon)?.icon;
	const ButtonIcon = sendIcons.find(i => i.value === settings?.send_button_icon)?.icon;
	const [suggestQ, setSuggestQ] = useState([]);
	const [inputBg, setInputBg] = useState('transparent');
	const [animateData, setAnimateData] = useState({});
	const [position, setPosition] = useState({
		x: 0,
		y: 0
	});
	const [dragging, setDragging] = useState(false);
	const [fullScreen, setFullScreen] = useState(false);
	const [chatType, setChatType] = useState(null) // `chat ` | `voice`;
	const [isListen, setIsListen] = useState(false);
	const [listenContinuous, setListenContinuous] = useState(false);
	const recognitionRef = useRef(null);
	const stopTypingRef = useRef(null);



	// Check origin and propreties;
	useEffect(() => {
		if (!apiKey) return;
		(async () => {
			try {
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/widget/verify-origin`;
				const req = await fetch(URL, {
					method: 'POST',
					headers: {
						"Content-Type": 'application/json'
					},
					body: JSON.stringify({ apiKey })
				})

				const res = await req.json();
				if (req.status !== 200 || res.err) {
					console.error("Echo error: ", res.err)
					return;
				}

				setIsValidOrigin(res.success);
			} catch (err) {
				alert("Domain verification failed, Something went wrong")
			}
		})()
	}, [apiKey])


	// ==================[Dynamic Style here]===============
	// =====================================================
	const [chatIconPreviewCls, setChatIconPreviewCls] = useState({
		position: 'fixed',
		right: '30px',
		bottom: '30px',
		zIndex: '9999',
		width: '40px',
		height: '40px',
		backgroundColor: '#0B1C30',
		borderRadius: '10px',
		color: 'white',
		display: 'flex',
		justifyContent: 'center',
		alignItems: 'center',
		fontSize: '20px',
		fontWeight: 'bold',
		cursor: 'pointer',
		overflow: 'hidden',
		boxShadow: '0 5px 18px #12254936',
	})

	const [chatMainCls, setChatMainCls] = useState({
		width: "380px",
		height: "450px",
		borderRadius: "16px",
		border: "1px solid #dce4ef",
		backgroundColor: "#FAFBFF",
		position: "fixed",
		right: "35px",
		bottom: "80px",
		boxShadow: "0 14px 48px #12254924",
		overflow: "hidden",
		backgroundImage: ' url("/chat_bg.jpeg")',
		backgroundSize: 'cover',
		backgroundRepeat: 'no - repeat'
	})

	const [launcherIconCls, setLauncherIconCls] = useState({
		color: 'white',
		fontSize: '20px',
	})

	const chatHeaderCls = {
		width: "100%",
		padding: "15px",
		backgroundColor: settings?.header_bg || "#0B1C30",
		color: settings?.header_text_bg || "white",
		borderTopLeftRadius: "7px",
		borderTopRightRadius: "7px",
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between"
	};

	const [chatBody, setChatBody] = useState({
		padding: "15px",
		display: "flex",
		flexDirection: "column",
		gap: "15px",
		minHeight: 0,
		overflowY: "auto",
		backgroundColor: "rgba(255, 255, 255, 0.281)",
	})

	const [systemChatContent, setSystemChatContent] = useState({
		maxWidth: "90%",
		padding: "10px",
		borderRadius: '15px',
		borderTopLeftRadius: '0px',
		border: "1px solid rgba(211, 211, 211, 0.5)",
		fontSize: "14px",
		textWrap: 'wrap',
		backgroundColor: 'white',
		color: 'black'
	})

	const [userChatContent, setUserChatContent] = useState({
		maxWidth: "90%",
		padding: "10px",
		borderRadius: '15px',
		borderTopRightRadius: '0px',
		border: "1px solid rgba(211, 211, 211, 0.5)",
		fontSize: "14px",
		textWrap: 'wrap',
		backgroundColor: '#295ae8',
		color: 'white'
	})


	const speak = (text) => {
		window.speechSynthesis.cancel();

		const utterance = new SpeechSynthesisUtterance(text);

		utterance.lang = "en-IN";
		utterance.rate = 1;
		utterance.pitch = 1;
		utterance.volume = 1;

		utterance.onstart = () => {
			setIsListen(false);
		};

		utterance.onend = () => {
			setIsListen(true);
		};

		utterance.onerror = (event) => {
			console.log("error:", event.error);
		};

		window.speechSynthesis.speak(utterance);
	}

	const speak2 = (textBase64) => {
		const binary = atob(textBase64);

		const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));

		const blob = new Blob([bytes], {
			type: "audio/wav"
		});

		const audioUrl = URL.createObjectURL(blob);

		const audio = new Audio(audioUrl);

		audio.onplay = () => {
			setIsListen(false);
			console.log("Audio started");
		};

		audio.onended = () => {
			URL.revokeObjectURL(audioUrl);

			setIsListen(true);
		};

		audio.onerror = (error) => {
			console.log("Audio error", error);
		};

		audio.play();
	}

	const listen = () => {
		const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
		const recognition = new SpeechRecognition();

		if (!SpeechRecognition) {
			console.log("Speech Recognition not supported");
			return;
		}

		if (recognitionRef.current) {
			recognitionRef.current.abort();
			recognitionRef.current = null;
		}

		//recognition.lang = "en-US";
		recognition.continuous = listenContinuous;
		recognition.interimResults = false;

		recognition.onstart = () => {
			//
		};

		recognition.onresult = async (event) => {
			const text = event.results[event.resultIndex][0].transcript;
			if (text === "") listen();

			await sendQuery(text);
		};

		recognition.onend = async () => {
			if (recognitionRef.current === recognition && isListen === true) {
				const check = window.confirm("Do you continue chat",);

				if (check) {
					recognitionRef.current.start();
				} else {
					recognitionRef.current = null;
					setChatType(null);
				}
			}
		};

		recognition.onerror = (event) => {
			console.log("listening error:", event.error);

			if (recognitionRef.current === recognition && event.error !== "no-speech") {
				recognitionRef.current = null;
			}

		};

		recognitionRef.current = recognition;
	};

	const startListning = () => {
		listen();
		recognitionRef.current.start();
	}

	const stopListening = () => {
		if (recognitionRef.current) {
			recognitionRef.current.abort();
			recognitionRef.current = null;
		}
	};


	useEffect(() => {
		if (chatBodyRef.current) {
			chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
		}
	}, [chats, loading, chatOpen]);

	// Save to Session storage
	useEffect(() => {
		const allChats = JSON.stringify(chats);
		window.sessionStorage.setItem(chatId, allChats);
	}, [chats, chatId])


	// Get Settings;
	useEffect(() => {
		if (!apiKey || !isValidOrigin) return;
		(async () => {
			try {
				setLoading(true);
				const URL = `${import.meta.env.VITE_API_URL}/api/v1/widget/get-settings-widget/${apiKey}`;
				const req = await fetch(URL, {
					headers: {
						"Content-Type": 'application/json'
					}
				})
				const res = await req.json();
				if (req.ok && res.data) {
					setSettings({
						...res.data
					})
				}
			} catch (err) {
				console.log("Echo error", err.message)
				alert("Something went wrong")
			} finally {
				setLoading(false)
			}
		})()
	}, [apiKey, isValidOrigin])


	// Update Settings
	useEffect(() => {
		const [offset01 = 10, offset02 = 10] = (settings?.launcher_button_offset ?? []);


		if (settings?.initial_message) {
			setChats(prev => {
				if (prev.length === 1 && prev[0].type === "system" && prev[0].chat === "") {
					return [{ type: "system", chat: settings.initial_message }];
				}
				return prev;
			});
		}

		// Launcher Settings;
		setChatIconPreviewCls(pv => {
			const iconStyle = { ...pv };

			if (settings?.launcher_button_color) {
				iconStyle.backgroundColor = settings.launcher_button_color
			}

			if (settings?.launcher_button_position) {
				iconStyle.top = "auto";
				iconStyle.bottom = "auto";
				iconStyle.left = "auto";
				iconStyle.right = "auto";

				switch (settings.launcher_button_position) {
					case "bottom-right":
						iconStyle.bottom = `${offset01}px`;
						iconStyle.right = `${offset02}px`;
						break;

					case "bottom-left":
						iconStyle.bottom = `${offset01}px`;
						iconStyle.left = `${offset02}px`;
						break;

					case "top-left":
						iconStyle.top = `${Number(offset01)}px`;
						iconStyle.left = `${offset02}px`;
						break;

					case "top-right":
						iconStyle.top = `${Number(offset01)}px`;
						iconStyle.right = `${offset02}px`;
						break;

					default:
						iconStyle.bottom = `${offset01}px`;
						iconStyle.right = `${offset02}px`;
				}
			}

			if (settings?.launcher_button_size) {
				switch (settings.launcher_button_size) {
					case 'large':
						iconStyle.width = `${60}px`;
						iconStyle.height = `${60}px`;
						break;
					case 'medium':
						iconStyle.width = `${40}px`;
						iconStyle.height = `${40}px`;
						break;
					case 'small':
						iconStyle.width = `${30}px`;
						iconStyle.height = `${30}px`;
						break;
					default:
						iconStyle.width = `${40}px`;
						iconStyle.height = `${40}px`;
						break;
				}

			}

			if (settings?.launcher_button_shadow) {
				iconStyle.boxShadow = '0 5px 18px #12254936';
			}
			if (!settings?.launcher_button_shadow) {
				iconStyle.boxShadow = 'none';
			}

			if (settings?.launcher_border_radius) {
				iconStyle.borderRadius = `${settings?.launcher_border_radius}px`;
			}


			return iconStyle
		})

		// Chat main Body;
		setChatMainCls(pv => {
			const mainStyle = { ...pv };

			if (settings?.launcher_button_position) {
				mainStyle.top = "auto";
				mainStyle.bottom = "auto";
				mainStyle.left = "auto";
				mainStyle.right = "auto";

				switch (settings.launcher_button_position) {
					case "bottom-right":
						mainStyle.bottom = `${Number(offset01) + 50}px`;
						mainStyle.right = `${offset02}px`;
						break;

					case "bottom-left":
						mainStyle.bottom = `${Number(offset01) + 50}px`;
						mainStyle.left = `${offset02}px`;
						break;

					case "top-left":
						mainStyle.top = `${Number(offset01) + 50}px`;
						mainStyle.left = `${offset02}px`;
						break;

					case "top-right":
						mainStyle.top = `${Number(offset01) + 50}px`;
						mainStyle.right = `${offset02}px`;
						break;

					default:
						mainStyle.bottom = `${Number(offset01) + 50}px`;
						mainStyle.right = `${offset02}px`;
				}
			}

			if (settings?.window_width) {
				mainStyle.width = `${settings.window_width}px`
			}

			if (settings?.window_height) {
				mainStyle.height = `${settings.window_height}px`
			}

			if (settings?.show_window_shadow) {
				mainStyle.boxShadow = `0 14px 48px #12254924`
			}
			if (!settings?.show_window_shadow) {
				mainStyle.boxShadow = `none`
			}

			if (settings?.show_window_bg_img) {
				mainStyle.backgroundImage = 'url("/chat_bg.jpeg")'
			}
			if (!settings?.show_window_bg_img) {
				mainStyle.backgroundImage = 'none'
			}



			return mainStyle;
		})

		// Launcher SVG icon
		setLauncherIconCls(pv => {
			const iconStyle = { ...pv };

			if (settings?.launcher_icon_color) {
				iconStyle.color = settings.launcher_icon_color;
			}

			if (settings?.launcher_button_size) {
				switch (settings.launcher_button_size) {
					case 'large':
						iconStyle.fontSize = '40px'
						break;
					case 'medium':
						iconStyle.fontSize = '25px'
						break;
					case 'small':
						iconStyle.fontSize = '20px'
						break;
					default:
						iconStyle.fontSize = '25px'
				}

			}

			return iconStyle
		})

		if (settings?.suggested_questions)
			setSuggestQ(settings?.suggested_questions)
		if (settings?.suggested_questions?.length < 1)
			setSuggestQ([])


		if (settings?.message_font_size) {
			setSystemChatContent(pv => {
				return {
					...pv,
					fontSize: `${settings?.message_font_size}px`
				}
			})
			setUserChatContent(pv => {
				return {
					...pv,
					fontSize: `${settings?.message_font_size}px`
				}
			})
		}

		if (settings?.message_font_family) {
			setSystemChatContent(pv => {
				return {
					...pv,
					fontFamily: `${settings?.message_font_family}`
				}
			})
			setUserChatContent(pv => {
				return {
					...pv,
					fontFamily: `${settings?.message_font_family}`
				}
			})
		}

		if (settings?.message_line_height) {
			setSystemChatContent(pv => {
				return {
					...pv,
					lineHeight: `${Number(settings?.message_line_height) + 10}px`
				}
			})
			setUserChatContent(pv => {
				return {
					...pv,
					lineHeight: `${Number(settings?.message_line_height) + 10}px`
				}
			})
		}

		if (settings?.input_area_bg) {
			setInputBg(settings.input_area_bg)
		}

		if (settings?.bot_bubble_bg) {
			setSystemChatContent({
				...systemChatContent,
				backgroundColor: settings.bot_bubble_bg
			})
		}

		setSystemChatContent(pv => {
			const systemChat = { ...pv };

			if (settings?.bot_bubble_bg) {
				systemChat.backgroundColor = settings.bot_bubble_bg;
			}

			if (settings?.bot_bubble_text) {
				systemChat.color = settings.bot_bubble_text;
			}

			if (settings?.bubble_radius) {
				systemChat.borderRadius = `0px ${settings.bubble_radius}px ${settings.bubble_radius}px ${settings.bubble_radius}px`;
				systemChat.borderTopLeftRadius = '0px';
			}

			return systemChat;
		})

		setUserChatContent(pv => {
			const userChat = { ...pv };

			if (settings?.user_bubble_bg) {
				userChat.backgroundColor = settings.user_bubble_bg;
			}

			if (settings?.user_bubble_text) {
				userChat.color = settings.user_bubble_text;
			}

			if (settings?.bubble_radius) {
				userChat.borderRadius = `${settings.bubble_radius}px 0px ${settings.bubble_radius}px ${settings.bubble_radius}px`;
			}

			return userChat;
		})

		if (settings?.bubble_spacing) {
			setChatBody({
				...chatBody,
				gap: `${settings.bubble_spacing}px`
			})
		}


		if (settings?.window_animation) {
			switch (settings.window_animation) {
				case 'fade':
					setAnimateData({
						initial: { opacity: 0 },
						animate: { opacity: 1 },
						transition: { duration: 0.6 }
					})
					break;

				case 'slide':
					setAnimateData({
						initial: { x: -50, opacity: 0 },
						animate: { x: 0, opacity: 1 },
						transition: {
							duration: 0.2,
							ease: "easeOut",
						}
					})
					break;

				case 'bounce':
					setAnimateData({
						initial: { scale: 0.8, y: -20, opacity: 0 },
						animate: { scale: 1, y: 0, opacity: 1 },
						transition: {
							type: "spring",
							stiffness: 350,
							damping: 8,
						}
					})
					break;

				case 'none':
					setAnimateData({
						initial: { scale: 0.8, y: -20, opacity: 0 },
						animate: { scale: 1, y: 0, opacity: 1 },
						transition: {
							type: "spring",
							stiffness: 350,
							damping: 8,
						}
					})
					break;
				default:
					setAnimateData({})
					break;
			}
		}


	}, [settings])


	// First Time Speak inital message;
	// Listening... Also
	useEffect(() => {
		if (chatType === "voice" && chats.length === 1) {
			speak(settings.initial_message);
		}

		if (chatType === "voice") {
			startListning();
		}
	}, [chatType]);


	const typeMessage = async (message, voice, contactInfo) => {
		const typingId = Symbol();

		stopTypingRef.current = false;

		setChats((pv) => [
			...pv,
			{ type: "system", chat: "", typingId }
		]);

		if (chatType === "voice") {
			speak(voice || message);
		}

		for (let i = 0; i < message.length; i++) {
			const current = message.slice(0, i + 1);

			if (stopTypingRef.current) break;

			setChats(rows => rows.map(row => row.typingId === typingId
				? { ...row, chat: current } : row));

			await new Promise(resolve => setTimeout(resolve, 20));
		}

		if (contactInfo && !stopTypingRef.current) {
			setChats(rows => rows.map(row => row.typingId === typingId
				? { ...row, contactInfo } : row));
		}

		if (!recognitionRef.current && chatType === 'voice') {
			startListning();
		}
	};


	const sendQuery = async (q) => {
		const text = (q || query).trim();
		if (!text || loading || live.waiting) return;
		setLoading(true);
		live.setError("");
		if (!q) setQuery("");

		try {
			if (live.active) {
				await live.send(text);
				return;
			}

			setChats(prev => [...prev, { type: "user", chat: text }]);

			if (chatType === "voice") stopListening();

			const response = await fetch(import.meta.env.VITE_API_URL + "/api/v1/web/query-bot", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					apiKey, chatId, query: text,
					history: JSON.stringify(chats)
				})
			});

			const result = await response.json();

			if (!response.ok) throw new Error(result.err || "Could not send your message.");

			if (result.handoff) {
				setChats(prev => [...prev, { type: "system", chat: result.data, contactInfo: result.contactInfo }]);
				live.start(result.handoff);
				return;
			}

			await typeMessage(result.data, result.speach, result.contactInfo);

			if (result.type === "form") {
				setChats(prev => [...prev, { type: "form", chat: result.hook, payload: null }]);
			}
		} catch (err) {
			live.setError(err.message);
			setQuery(current => current || text);
			if (!live.active) setChats(prev => prev.at(-1)?.type === "user" && prev.at(-1).chat === text ? prev.slice(0, -1) : prev);
		} finally {
			setLoading(false);
			if (chatType === "voice") startListning();
		}
	};


	const handleMouseDown = (e) => {
		if (e.target.closest('button, a')) return;
		e.preventDefault();

		const chatElement = e.currentTarget.parentElement;

		const rect = chatElement.getBoundingClientRect();

		const startX = e.clientX;
		const startY = e.clientY;

		const initialX = rect.left;
		const initialY = rect.top;

		setPosition({
			x: initialX,
			y: initialY
		});

		const handleMouseMove = (e) => {
			setDragging(true);

			const newX = initialX + (e.clientX - startX);
			const newY = initialY + (e.clientY - startY);

			setPosition({
				x: newX,
				y: newY
			});
		};

		const handleMouseUp = () => {
			window.removeEventListener("mousemove", handleMouseMove);
			window.removeEventListener("mouseup", handleMouseUp);
		};

		window.addEventListener("mousemove", handleMouseMove);
		window.addEventListener("mouseup", handleMouseUp);
	};


	// Chat Window Close & Reset All;
	const chatClose = () => {
		setChatOpen(false);
		setQuery('');
		recognitionRef.current?.stop();
		setChatType(null);
	}


	if (!isValidOrigin) return;

	return (
		<>
			<MasterSearch
				launcherStyle={chatIconPreviewCls}
				onConversionClick={(text) => {
					setChatOpen(true);
					sendQuery(text);
				}}
			/>
			{
				chatOpen && (
					<motion.div className="support-chat"
						data-fullscreen={fullScreen}
						initial={animateData.initial}
						animate={animateData.animate}
						transition={animateData.transition}
						style={{
							...chatMainCls,
							...(fullScreen ? {
								width: "100%",
								height: "100%",
								left: 0,
								top: 0,
								right: "auto",
								bottom: "auto"
							} : dragging && {
								left: position.x,
								top: position.y,
								right: "auto",
								bottom: "auto"
							})
						}}
					>
						<div style={chatHeaderCls}
							onMouseDown={fullScreen ? null : handleMouseDown}
							className='active:cursor-grabbing cursor-grab select-none'>
							<div className='flex items-center gap-4'>
								<div className='w-8.75 h-8.75 rounded-lg bg-[#004AC6] text-white grid place-items-center overflow-hidden'>
									{
										settings?.header_logo ? (
											<img src={
												isBase64(settings.header_logo) ?
													settings.header_logo :
													`${import.meta.env.VITE_API_URL}/public/${settings.header_logo}`
											}
											/>
										) : <BsRobot size={20} />
									}
								</div>
								<div>
									<h1>
										{settings?.bot_name ? settings?.bot_name : 'CrawlBot AI'}
									</h1>
									<p className='text-[10px]'>
										{
											settings?.online_status && (
												<FaCircle size={7} className='text-green-600 inline mr-1 active__icon' />
											)
										}
										{live.active ? live.label : settings?.subtitle || 'Active'}
									</p>
								</div>
							</div>
							<div className='flex items-center gap-1 contact__btns'>
								{
									settings.whatsapp_number && (
										<a
											href={`https://wa.me/${settings.whatsapp_number}`}
											target='_blank'
											style={{
												"backgroundColor": settings.contact_icon_bg || "green",
												"color": settings.contact_icon_fg || "white"
											}}
										>
											<FaWhatsapp />
										</a>
									)
								}
								{
									settings.phone_number && (
										<a
											href={`tel:${settings.phone_number}`}
											style={{
												"backgroundColor": settings.contact_icon_bg || "green",
												"color": settings.contact_icon_fg || "white"
											}}
										>
											<MdCall />
										</a>
									)
								}
								{
									settings.email && (
										<a
											href={`mailto:${settings.email}`}
											style={{
												"backgroundColor": settings.contact_icon_bg || "green",
												"color": settings.contact_icon_fg || "white"
											}}
										>
											<IoIosMail />
										</a>
									)
								}

								{

									<button
										className='text-white cursor-pointer p-2'
										aria-label={fullScreen ? 'Restore chat' : 'Maximize chat'}
										onClick={() => setFullScreen(prev => !prev)}
									>
										{fullScreen ? <MdOutlineCloseFullscreen /> : <LuMaximize2 />}
									</button>

								}

								{
									settings?.close_button && (
										<button
											className='text-white cursor-pointer p-2'
											onClick={() => chatClose()}
										>
											<MdClose />
										</button>
									)
								}
							</div>
						</div>

						{/* Chat Type */}
						{/* {
							chatType === null && (
								<div className='w-full h-full flex items-center justify-center flex-col gap-3 px-6 -mt-11'>
									<div className='chat__type__card' onClick={() => {
										setChatType('voice');
										setListenContinuous(true);
									}}>
										<div className='w-full flex items-center gap-4'>
											<img src={micSvg} className='h-15' />
											<div>
												<p className='text-sm font-bold'>Voice</p>
												<p className='text-xs text-gray-500'>Natural Talk with AI</p>
											</div>
										</div>
										<MdOutlineKeyboardArrowRight size={25} className='text-gray-500' />
									</div>
									<div className='chat__type__card' onClick={() => setChatType('chat')}>
										<div className='w-full flex items-center gap-4'>
											<IoChatbubbleEllipses size={50} className='text-blue-400' />
											<div>
												<p className='text-sm font-bold'>Text</p>
												<p className='text-xs text-gray-500'>Type your message</p>
											</div>
										</div>
										<MdOutlineKeyboardArrowRight size={25} className='text-gray-500' />
									</div>
								</div>
							)
						} */}

						{/* Chat Body */}
						<div className="support-log" style={chatBody} ref={chatBodyRef} role="log">
							{
								chats?.map((c, index) => {
									return (<React.Fragment key={c.id || index}>{
										c.type === "system" ? (
											<div className='system__chat'>
												{
													(chats.length - 1 === index && loading) ? (
														<img src={gemini} alt="" className='h-12.5' />
													) : (
														null
													)
												}
												<div className={c.contactInfo ? "min-w-0" : "contents"}>
													<div style={systemChatContent} className="min-w-0">
														<BotMarkdown>{c.chat}</BotMarkdown>
													</div>
													{c.contactInfo && <ContantInfoBubble contact={c.contactInfo} />}
												</div>
											</div>
										) : c.type === "notice" ? (
											<div className="support-notice" role="status">{c.chat}</div>
										) : c.type === "agent" ? (
											<div className="support-reply">
												<small>Support agent &middot; {new Date(c.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
												<div style={systemChatContent}>{c.chat}</div>
											</div>
										) : c.type === "form" ? (
											(() => {
												if (c.payload) {
													return <DynamicInfoTable payload={c.payload} />
												} else {
													return <DynamicForm
														data={c.chat || []}
														apiKey={apiKey}
														onSubmit={(data) => {
															const { msg, payload } = data;
															typeMessage(msg);
															setChats(rows => rows.map(row => row === c ? { ...row, payload } : row));
														}}
													/>
												}
											})()
										) : (
											<div className='user__chat'>
												<div style={userChatContent}>{c.chat}</div>
												{/* <FaUser className='user__icon' size={18} /> */}
											</div>
										)}</React.Fragment>

									)
								})
							}
						</div>

						{/* ================ [Chat Footer Based on Chat Type] ============= */}
						{/* =============================================================== */}
						{
							(
								<>
									<div className='w-full flex items-center justify-end gap-1 flex-wrap px-3 mb-1 text-[12px] bg-white'>
										{
											!live.active && chats.length <= 1 && suggestQ.map((sq, index) => {
												if (!sq || sq === "") return;

												return (
													<button key={index}
														onClick={() => {
															sendQuery(sq);
														}}
														className='cursor-pointer rounded border border-blue-400 text-blue-500 hover:bg-blue-400 hover:text-white px-0.75'>
														{sq}
													</button>
												)
											})
										}
									</div>
									<div className="chat__footer">
										{live.pending && <button className="support-leave" disabled={live.leaving} onClick={live.leave}>Leave queue and return to bot</button>}
										{live.error && <div role="alert" className="support-error">{live.error}</div>}
										<div style={{ backgroundColor: inputBg }}
											className='chat__composer w-full flex items-center justify-between rounded-xl p-2'>
											<input type="text"
												disabled={live.waiting} maxLength={5000} aria-label="Message"
												placeholder={live.waiting ? live.label : live.active ? 'Message the agent...' : settings?.place_holder_text || 'Ask a question...'}
												className='border-none outline-none text-sm w-[90%]'
												value={query}
												onChange={(e) => setQuery(e.target.value)}
												onKeyDown={(e) => {
													if (e.key === "Enter" && !e.nativeEvent.isComposing) {
														sendQuery();
													}
												}}
											/>
											<button
												aria-label="Send message" disabled={loading || live.waiting || !query.trim()} onClick={() => sendQuery()}
												className='cursor-pointer text-blue-800'
											>
												{ButtonIcon ? <ButtonIcon /> : <IoSendSharp size={15} />}
											</button>
										</div>
										<a href="https://www.wearetechinnovator.com/" target='_blank'>
											<p className='chat__poweredby'>
												Powered by TECHINNOVATOR
											</p>
										</a>
									</div>
								</>
							)
						}
						{/* {
							chatType === "voice" && (
								<div>
									<div className="chat__footer">

										{isListen ? <VoiceWave /> : <AiSpeakWave />}

										<div
											onClick={() => {
												setChatType(null);

												setListenContinuous(false);
												stopListening();
												setIsListen(true);

												window.speechSynthesis.cancel();
												stopTypingRef.current = true;
											}}
											className='w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center mx-auto hover:scale-110 transition-all cursor-pointer'>
											<MdOutlineCallEnd
												size={20}
											/>
										</div>

										<a href="https://www.wearetechinnovator.com/" target='_blank'>
											<p className='chat__poweredby'>
												Powered by TECHINNOVATOR
											</p>
										</a>
									</div>
								</div>
							)
						} */}
					</motion.div>
				)
			}
			<div
				style={chatIconPreviewCls}
				className={`chat__icon ${chatOpen && 'active'}`}
				onClick={() => setChatOpen(!chatOpen)}
			>
				{
					LauncherIcon ? (
						<LauncherIcon
							className={`icon ${chatOpen && 'active'}`}
							style={launcherIconCls}
						/>
					) : <BsChatLeft
						className={`icon ${chatOpen && 'active'}`}
						style={launcherIconCls}
					/>
				}
			</div>
		</>
	)
}

export default App;
