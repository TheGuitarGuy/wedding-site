// Answers guests' questions in the site's chat bubble with Google's Gemini, using only the wedding
// details the site sends along with each question (built from src/data/content.js).
//
// Setup (once, in the same Apps Script project as rsvp.gs):
//   1. At aistudio.google.com, choose Get API key → Create API key and copy it. The free tier needs
//      no billing or prepayment, but Google may use free-tier questions to improve its products.
//   2. In Apps Script: Project Settings (gear icon) → Script properties → Add script property:
//        Property: GEMINI_API_KEY    Value: your key
//   3. Back in the editor: Files → + → Script, name it "chat", and replace its contents with this file.
//      Also replace appsscript.json with the one from this folder (turn on "Show appsscript.json
//      manifest file" in Project Settings if you don't see it); it adds permission to call the API.
//   4. Deploy → Manage deployments → edit → Version: New version, and approve the new permission.
//   5. Set `chat.enabled` to true in src/data/content.js.

// A free-tier model; see aistudio.google.com/docs/models for others
const CHAT_MODEL = 'gemini-3.5-flash-lite'

// Limits that keep the bot within the free tier's quota even if someone hammers the URL
const MAX_CHAT_PER_MINUTE = 20
const MAX_CHAT_PER_HOUR = 200
const MAX_QUESTION_LENGTH = 500
const MAX_TURNS = 10 // earlier messages sent along so follow-up questions make sense
const MAX_INFO_LENGTH = 20000

const CHAT_RULES = `You answer guests' questions in a chat bubble on a couple's wedding website.

Answer only from the wedding details below. If they don't cover the question, say you're not sure and suggest asking the couple directly; never guess at times, places, dress code, or anything else not stated. Some details may still be placeholder text (like "lorem ipsum"); treat those as unknown.

Keep answers to one to three friendly sentences in plain text, with no markdown. If someone asks for something unrelated to the wedding, kindly say you can only help with wedding questions.`

function chat(data) {
  try {
    const messages = chatMessages(data.messages)
    if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ ok: false, error: 'Bad request' })
    if (tooMany('chat-minute', MAX_CHAT_PER_MINUTE, 60) || tooMany('chat-hour', MAX_CHAT_PER_HOUR, 3600)) {
      return json({ ok: false, error: 'Too many questions right now, please try again in a minute' })
    }

    const key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY')
    if (!key) throw new Error('GEMINI_API_KEY script property is not set')

    const info = String(data.info || '').slice(0, MAX_INFO_LENGTH)
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + CHAT_MODEL + ':generateContent'
    const res = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': key },
      muteHttpExceptions: true,
      payload: JSON.stringify({
        systemInstruction: { parts: [{ text: CHAT_RULES + '\n\n<wedding_details>\n' + info + '\n</wedding_details>' }] },
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        // Room for any thinking the model does plus a short answer
        generationConfig: { maxOutputTokens: 2048 },
      }),
    })
    if (res.getResponseCode() !== 200) throw new Error('Gemini API ' + res.getResponseCode() + ': ' + res.getContentText())

    const result = JSON.parse(res.getContentText())
    const candidate = (result.candidates || [])[0]
    if ((result.promptFeedback && result.promptFeedback.blockReason) || (candidate && candidate.finishReason === 'SAFETY')) {
      return json({ ok: true, reply: 'Sorry, I can’t help with that one.' })
    }
    const reply = ((candidate && candidate.content && candidate.content.parts) || [])
      .filter((part) => part.text && !part.thought)
      .map((part) => part.text)
      .join('')
      .trim()
    if (!reply) throw new Error('Empty reply (finishReason: ' + (candidate && candidate.finishReason) + ')')
    return json({ ok: true, reply: reply })
  } catch (err) {
    // Details go to the script's Executions log, not back to whoever sent the request
    console.error(err)
    return json({ ok: false, error: 'Something went wrong' })
  }
}

// The conversation so far, trimmed to plain text turns that start with a question
function chatMessages(history) {
  const turns = (Array.isArray(history) ? history : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-MAX_TURNS)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === 'user' ? MAX_QUESTION_LENGTH : 2000) }))
  while (turns.length && turns[0].role !== 'user') turns.shift()
  return turns
}

// To check the bot from the editor: pick testChat in the function menu, click Run, and read the
// Execution log (web app runs from guests often don't show logs)
function testChat() {
  console.log(chat({ info: 'Time: 3 PM', messages: [{ role: 'user', content: 'What time does it start?' }] }).getContent())
}
