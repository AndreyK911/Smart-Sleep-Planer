function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

navigator.serviceWorker.register("/sw.js").then(reg => {
  document.getElementById("sub").onclick = async () => {
    const key = (await (await fetch("/vapid_public")).json()).publicKey;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key)
    });
    await fetch("/subscribe", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(sub)
    });
    alert("Subscribed!");
  };

  document.getElementById("send").onclick = () => {
    fetch("/send", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({msg: "Hi!"})
    });
  };
});
