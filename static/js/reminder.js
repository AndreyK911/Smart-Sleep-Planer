// static/js/reminder.js
document.addEventListener("DOMContentLoaded", () => {
    // Elements
    const infoEl = document.getElementById("reminderInfo");
    const listEl = document.getElementById("notificationsList");

    // Request notification permission up front (non-blocking)
    if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission().catch(() => {});
    }

    // Helper: normalize server item keys (support both {text:..} and {message:..})
    function normalizeItem(item) {
        return {
            id: item.id,
            text: item.text || item.message || item.msg || "",
            time: item.time || item.at || item.hour || ""
        };
    }

    // Helper: schedule a browser notification for an HH:MM time string
    function scheduleBrowserNotification(text, timeStr) {
        if (!timeStr) return;
        // parse HH:MM
        const [hStr, mStr] = timeStr.split(":");
        if (hStr === undefined || mStr === undefined) return;

        const hour = parseInt(hStr, 10);
        const minute = parseInt(mStr, 10);
        if (Number.isNaN(hour) || Number.isNaN(minute)) return;

        // build notifyTime today at hour:minute
        const now = new Date();
        const notifyTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);

        // if already passed today — schedule for tomorrow
        if (notifyTime <= now) notifyTime.setDate(notifyTime.getDate() + 1);

        const delay = notifyTime - now;
        // schedule
        setTimeout(() => {
            if (Notification.permission === "granted") {
                // show system notification
                new Notification("Sleep Reminder", { body: text });
            } else {
                // fallback UI if no permission: flash in-page alert (optional)
                // small visual cue: prepend to list
                const fallback = document.createElement("li");
                fallback.className = "notifications__fallback";
                fallback.textContent = `REMINDER (missed permission): ${timeStr} - ${text}`;
                listEl.insertBefore(fallback, listEl.firstChild);
            }
        }, delay);
    }

    // Fetch notifications from server
    fetch("/api/notifications")
        .then(res => {
            if (!res.ok) {
                throw new Error("Server returned " + res.status);
            }
            return res.json();
        })
        .then(data => {
            // server may return either an array or { notifications: [...] }
            let items = [];
            if (Array.isArray(data)) items = data;
            else if (Array.isArray(data.notifications)) items = data.notifications;
            else if (Array.isArray(data.data)) items = data.data; // just in case

            // normalize each item and render
            if (!items.length) {
                infoEl.textContent = "No reminders";
                listEl.innerHTML = "";
                return;
            }

            infoEl.textContent = `${items.length} notification(s) saved`;
            listEl.innerHTML = "";

            items.forEach(raw => {
                const it = normalizeItem(raw);
                const li = document.createElement("li");
                li.className = "notifications__item";
                // li.textContent = `${it.time} — ${it.text}`;                   <-- Nikita edited
                //                                                               <-- Nikita edited
                // <div> for time                                                <-- Nikita edited
                const timeDiv = document.createElement("div");//                 <-- Nikita edited
                timeDiv.className = "notifications__time";//                     <-- Nikita edited
                timeDiv.textContent = it.time;//                                 <-- Nikita edited
                //                                                               <-- Nikita edited
                // <div> for text                                                <-- Nikita edited
                const textDiv = document.createElement("div");//                 <-- Nikita edited
                textDiv.className = "notifications__text";//                     <-- Nikita edited
                textDiv.textContent = it.text;//                                 <-- Nikita edited

                // Create delete button
                const delBtn = document.createElement("button");
                delBtn.textContent = "Delete";
                delBtn.className = "notifications__delete";
                // delBtn.style.marginLeft = "10px";                             <-- Nikita edited
                delBtn.addEventListener("click", () => {
                    if (!it.id) return alert("No ID to delete!");
                    fetch(`/api/delete/${it.id}`, { method: "DELETE" })
                        .then(res => res.json())
                        .then(resData => {
                            alert(resData.message);
                            li.remove();
                        })
                        .catch(err => alert("Error deleting: " + err));
                });

                li.appendChild(timeDiv);//                                       <-- Nikita edited
                li.appendChild(textDiv);//                                       <-- Nikita edited
                li.appendChild(delBtn);
                listEl.appendChild(li);

                // schedule browser notification
                scheduleBrowserNotification(it.text, it.time);
            });

        })
        .catch(err => {
            console.error("Failed to load notifications:", err);
            infoEl.textContent = "Error loading reminders";
            listEl.innerHTML = `<li class="notifications__error">Unable to load notifications.</li>`;
        });
});
