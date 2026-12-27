import React, { useContext, useState } from "react"
import { LogoDark, Send } from "../assets/Assets"
import { ActiveConversation, Microphone, NewConversation } from '../components/Components'
import { ChatContext } from "../context/Chat"
import { sendChatMessage } from "../services/chat"

const Conversation: React.FC = () => {
  const { chats, setChats, isLoading, setIsLoading } = useContext(ChatContext)
  const [ inputMessage, setInputMessage ] = useState<string>('')

  async function submitMessage(message: string){
    const trimmedMessage = message.trim()
    setInputMessage('')
    if(!trimmedMessage) {
      return
    }
    setChats((prev) => [...prev, { role: "user", content: trimmedMessage }])

    setIsLoading(true)
    try {
      const out = await sendChatMessage([...chats, { role: 'user', content: trimmedMessage }])
      setChats((prev) => [...prev, { role: 'assistant', content: out || 'Maaf, Neobot belum bisa menjawab pertanyaan itu.' }])
    }catch(error){
      const errorMessage = error instanceof Error ? error.message : 'Maaf, Neobot sedang tidak bisa merespons. Coba lagi sebentar lagi.'
      setChats((prev) => [...prev, { role: 'assistant', content: errorMessage }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <section id="conversation-page" className="relative min-w-screen min-h-screen bg-primary-black">
        <div className="flex items-center gap-[14px] absolute top-6 left-6">
          <LogoDark style="w-[30px] md:w-[35px]" />
          <h1 className="text-white font-lexend font-semibold text-[14px] md:text-[17px]">Neobot.ai</h1>
        </div>
        <div className="w-[90%] mx-auto flex flex-col items-center">
          {/* Logo */}

          <main className="h-[90vh] w-[90%] absolute bottom-2 pt-5 lg:w-[950px] lg:bottom-5">
          {/* Conversation */}
          {chats?.length > 1 ? <ActiveConversation chats={chats} /> : <NewConversation />}

          {/* Input Form */}
            <form action="" className="w-full" onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault()
              submitMessage(inputMessage)
            }}>
              <div className="flex px-[22px] mx-auto py-[12px] items-center justify-between w-full text-[12px] text-white bg-secondary-black rounded-full shadow-sm outline-none lg:text-[16px] lg:px-[28px]">
                <input type="text" name="inputMessage" onChange={event => setInputMessage(event.target.value)} value={inputMessage} required autoComplete="off" autoFocus placeholder="Ketik sesuatu..." className={`outline-none w-[85%] bg-secondary-black h-[100%] ${isLoading && 'cursor-not-allowed'}`} disabled={isLoading}/>
                <div className="flex items-center gap-[12px]">
                  <div>
                    <Microphone setInputMessage={setInputMessage} submitMessage={submitMessage} />
                  </div>
                  <button className="p-2 rounded-full transition-colors duration-300 hover:bg-gray-500/30" type="submit"><Send style="w-[20px] lg:w-[25px]"/></button>
                </div>
              </div>
            </form>
          </main>
        </div>
      </section>
    </>
  )
}

export default Conversation
