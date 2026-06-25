document.addEventListener("DOMContentLoaded", () => {
    const wakeInput = document.getElementById("wakeTime");
    const calculateBtn = document.getElementById("calculate");
    const results = document.getElementById("results");
    const saveBtn = document.getElementById("saveBtn");

    let lastOptions = [];
    let selectedSleep = null;

    // Function to show notifications using browser Notification API
    function scheduleNotification(message, timeStr) {
        const [hour, min] = timeStr.split(":").map(Number);
        const now = new Date();
        let notifyTime = new Date();
        notifyTime.setHours(hour, min, 0, 0);
        // If time already passed today, schedule for tomorrow
        if (notifyTime < now) notifyTime.setDate(notifyTime.getDate() + 1);
        const delay = 5000;//notifyTime - now;

        setTimeout(() => {
            if (Notification.permission === "granted") {
                new Notification("Sleep Reminder", { body: message });
            }
        }, delay);
    }

    // Calculate sleep times
    calculateBtn.addEventListener("click", () => {
        const wake = wakeInput.value;
        if (!wake) return alert("Enter a wake time first!");

        fetch(`/api/schedule?wake=${wake}`)
            .then(res => res.json())
            .then(data => {
                results.innerHTML = "";
                if (data.options) {
                    lastOptions = data.options;
                    data.options.forEach((time, idx) => {
                        const li = document.createElement("li");
                        li.textContent = time;
                        li.style.cursor = "pointer";
                        li.addEventListener("click", () => {
                            // Highlight selected option
                            selectedSleep = time;
                            Array.from(results.children).forEach(el => {
                                el.style.fontWeight = "normal";
                                el.style.background = "none";//             <-- Nikita edited
                                el.style.border = "1px dashed #ffffff"//    <-- Nikita edited
                            });
                            li.style.fontWeight = "bold";
                            li.style.background = "#d9d9d91f";//            <-- Nikita edited
                            li.style.border = "1px solid #ffffff";//        <-- Nikita edited
                        });
                        results.appendChild(li);
                    });
                } else {
                    results.textContent = data.error;
                }
            })
            .catch(err => results.textContent = "Error: " + err);
    });

    // Save selected sleep time
    saveBtn.addEventListener("click", () => {
        if (!selectedSleep) return alert("Select a sleep time first!");
        const wake = wakeInput.value;

        fetch("/api/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ wake_time: wake, sleep_time: selectedSleep })
        })
        .then(res => {
            if (!res.ok) throw new Error("Server returned " + res.status);
            return res.json();
        })
        .then(data => {
            if (data.error) {
                alert("Save failed: " + data.error);
                return;
            }

            console.log("Saved with id:", data.id);   // id
            alert(data.message);

            // Schedule notifications for this sleep time
            Notification.requestPermission().then(permission => {
                if (permission === "granted") {
                    scheduleNotification("Stop drinking caffeine", subtractTime(selectedSleep, 5));
                    scheduleNotification("Turn off screens", subtractTime(selectedSleep, 1));
                    scheduleNotification("Time to sleep", selectedSleep);
                }
            });
        })

        .catch(err => alert("Error: " + err));
    });

    // Utility function to subtract hours from HH:MM string
    function subtractTime(timeStr, hours) {
        const [hour, min] = timeStr.split(":").map(Number);
        const dt = new Date();
        dt.setHours(hour - hours, min, 0, 0);
        return dt.toTimeString().slice(0, 5);
    }
});
