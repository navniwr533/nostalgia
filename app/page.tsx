'use client';
import Head from 'next/head';
import Script from 'next/script';

export default function Home() {
  return (
    <>
      <Head>
        <title>Retro Chat</title>
        <link rel="stylesheet" href="/style.css" />
      </Head>
      <div id="app">
        <div id="settings">
            <select id="era-select"></select>
            <button id="start-chat">Enter Chatroom</button>
        </div>
        <div id="chatroom" className="hidden">
            <div id="messages"></div>
            <div id="input-area">
                <input type="text" id="message-input" placeholder="Type a message..."/>
                <button id="send-button">Send</button>
            </div>
        </div>
      </div>
      <Script src="/app.js" />
    </>
  )
}
