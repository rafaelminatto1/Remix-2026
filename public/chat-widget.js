(() => {
  // Configuration - Replace with your actual clinic ID and function URL
  const CLINIC_ID = "activity_fisioterapia"; // Default for the user's requirement
  const API_URL =
    "https://southamerica-east1-gen-lang-client-0712485137.cloudfunctions.net/widgetMessage";

  // State
  const widgetId =
    localStorage.getItem("fisioflow_widget_id") || Math.random().toString(36).substring(2, 15);
  localStorage.setItem("fisioflow_widget_id", widgetId);

  let isOpen = false;
  let messages = [];
  const _clinicName = "Activity Fisioterapia";
  let pollInterval = null;

  // Styles
  const styles = `
        #fisioflow-chat {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 999999;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        #fisioflow-button {
            width: 60px;
            height: 60px;
            border-radius: 30px;
            background: #10b981;
            box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        #fisioflow-button:hover {
            transform: scale(1.1);
        }
        #fisioflow-window {
            position: absolute;
            bottom: 80px;
            right: 0;
            width: 350px;
            height: 500px;
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 24px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.1);
            display: none;
            flex-direction: column;
            overflow: hidden;
            transform: translateY(20px);
            opacity: 0;
            transition: all 0.3s ease;
        }
        #fisioflow-window.open {
            display: flex;
            transform: translateY(0);
            opacity: 1;
        }
        #fisioflow-header {
            padding: 20px;
            background: #10b981;
            color: white;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        #fisioflow-header .avatar {
            width: 40px;
            height: 40px;
            background: rgba(255,255,255,0.2);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
        #fisioflow-messages {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .ff-msg {
            max-width: 80%;
            padding: 10px 14px;
            border-radius: 16px;
            font-size: 14px;
            line-height: 1.4;
        }
        .ff-msg.in {
            background: #f1f5f9;
            color: #1e293b;
            align-self: flex-start;
            border-bottom-left-radius: 4px;
        }
        .ff-msg.out {
            background: #10b981;
            color: white;
            align-self: flex-end;
            border-bottom-right-radius: 4px;
        }
        #fisioflow-input-area {
            padding: 15px;
            border-top: 1px solid #f1f5f9;
            display: flex;
            gap: 8px;
        }
        #fisioflow-input {
            flex: 1;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 8px 12px;
            outline: none;
            font-size: 14px;
        }
        #fisioflow-send {
            background: #10b981;
            color: white;
            border: none;
            border-radius: 10px;
            padding: 0 12px;
            cursor: pointer;
        }
    `;

  // Initialize UI
  const injectStyles = () => {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
  };

  const createWidget = () => {
    const container = document.createElement("div");
    container.id = "fisioflow-chat";
    container.innerHTML = `
            <div id="fisioflow-window">
                <div id="fisioflow-header">
                    <div class="avatar">A</div>
                    <div>
                        <div style="font-weight: bold;">Activity Fisioterapia</div>
                        <div style="font-size: 10px; opacity: 0.8;">Atendimento Online</div>
                    </div>
                </div>
                <div id="fisioflow-messages"></div>
                <div id="fisioflow-input-area">
                    <input type="text" id="fisioflow-input" placeholder="Digite sua mensagem...">
                    <button id="fisioflow-send">Enviar</button>
                </div>
                <div style="text-align: center; padding: 5px; font-size: 9px; color: #94a3b8;">
                    Powered by FisioFlow AI
                </div>
            </div>
            <div id="fisioflow-button">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg>
            </div>
        `;
    document.body.appendChild(container);

    // Events
    const btn = document.getElementById("fisioflow-button");
    const win = document.getElementById("fisioflow-window");
    const input = document.getElementById("fisioflow-input");
    const sendBtn = document.getElementById("fisioflow-send");

    btn.onclick = () => {
      isOpen = !isOpen;
      win.classList.toggle("open", isOpen);
      if (isOpen) {
        input.focus();
        startPolling();
      } else {
        stopPolling();
      }
    };

    const handleSend = async () => {
      const text = input.value.trim();
      if (!text) return;
      input.value = "";

      // Optimistic update
      addMessage(text, "out");

      try {
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clinicId: CLINIC_ID,
            widgetId: widgetId,
            patientName: "Visitante Site",
            body: text,
          }),
        });
      } catch (_err) {}
    };

    sendBtn.onclick = handleSend;
    input.onkeypress = (e) => {
      if (e.key === "Enter") handleSend();
    };
  };

  const addMessage = (text, type) => {
    const msgs = document.getElementById("fisioflow-messages");
    const div = document.createElement("div");
    div.className = `ff-msg ${type}`;
    div.innerText = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}?clinicId=${CLINIC_ID}&widgetId=${widgetId}`);
      const data = await res.json();

      if (data.messages && data.messages.length > messages.length) {
        const newMsgs = data.messages.slice(messages.length);
        newMsgs.forEach((m) => {
          addMessage(m.body, m.direction === "outbound" ? "in" : "out"); // Note: direction from clinic view is opposite to widget view
        });
        messages = data.messages;
      }
    } catch (_err) {}
  };

  const startPolling = () => {
    fetchMessages();
    pollInterval = setInterval(fetchMessages, 3000);
  };

  const stopPolling = () => {
    if (pollInterval) clearInterval(pollInterval);
  };

  // Run
  injectStyles();
  createWidget();
})();
