import React, { useContext, useState } from 'react'
import { Pencil } from '../assets/Assets'
import { ChatContext } from '../context/Chat'
import { sendChatMessage } from '../services/chat'
interface ExampleProps {
  text: string
}

const ExamplePrompt: React.FC<ExampleProps> = ({ text }) => {
  const { chats, setChats, setIsLoading } = useContext(ChatContext)
  const [ isSending, setIsSending ] = useState(false)
  async function sendMessage(message: string){
    if(isSending) return
    setIsSending(true)
    setChats((prev) => [...prev, { role: "user", content: message }])

    setIsLoading(true)
    try {
      const out = await sendChatMessage([...chats, { role: 'user', content: message }])
      setChats((prev) => [...prev, { role: 'assistant', content: out || 'Maaf, Neobot belum bisa menjawab pertanyaan itu.' }])
    }catch(error){
      const errorMessage = error instanceof Error ? error.message : 'Maaf, Neobot sedang tidak bisa merespons. Coba lagi sebentar lagi.'
      setChats((prev) => [...prev, { role: 'assistant', content: errorMessage }])
    } finally {
      setIsLoading(false)
      setIsSending(false)
    }
  }
  return (
    <div onClick={() => sendMessage(text)} className="flex items-center gap-[8px] px-[12px] py-[8px] border border-[#f1f1f1] rounded-full cursor-pointer transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-[0px_0px_0px_0.5px_#ffffff]">
        <Pencil style='w-[12px]' />
        <h5 className="text-[#f1f1f1] text-[11px]">{ text }</h5>
    </div>
  )
}

export default ExamplePrompt
