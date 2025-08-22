let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
const audio = document.getElementById("audio");

const encouragementMessages = [
    "Great job! Keep going! ✨",
    "You're amazing! Task completed! 💪",
    "Fantastic! One step closer to your goals! 🌟",
    "Well done! Keep up the good work! 🎉",
    "Awesome! You're on fire! 🔥",
    "Excellent! Keep pushing forward! 🚀"
];

const messageBox = document.getElementById("message");
const saveTasks = () => localStorage.setItem("tasks", JSON.stringify(tasks));

const showMessage = (text) => {
    messageBox.textContent = text;
    messageBox.style.display="block";
    setTimeout(()=>messageBox.style.display="none",4000);
};

const addTask = (text, minutes=25) => {
    tasks.push({text, completed:false, remaining:minutes*60});
    saveTasks();
    updateTaskList();
};

document.getElementById("taskForm").addEventListener("submit",(e)=>{
    e.preventDefault();
    const input = document.getElementById("taskInput");
    if(input.value.trim() !== ""){
        addTask(input.value.trim());
        input.value="";
    }
});

const updateStats = () => {
    const numbers = document.getElementById("numbers");
    const progress = document.getElementById("progress");
    const progressCircle = document.getElementById("progressCircle");

    const completed = tasks.filter(t=>t.completed).length;
    const total = tasks.length;

    numbers.textContent = `${completed} / ${total}`;

    const percent = total>0 ? (completed/total)*100 : 0;
    progress.style.width = percent+"%";

    const dashoffset = 283 - (283 * completed / (total || 1));
    progressCircle.style.strokeDashoffset = dashoffset;
};

const startCountdown = (task, timerSpan) => {
    let interval = setInterval(()=>{
        if(task.completed){ clearInterval(interval); return; }

        const min = Math.floor(task.remaining/60);
        const sec = task.remaining%60;
        timerSpan.textContent = `${min.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;

        task.remaining--;

        if(task.remaining < 0){
            clearInterval(interval);
            audio.play();
            showMessage("Pomodoro finished! Take a short break! ☕");
        }
    },1000);
};

const updateTaskList = () => {
    const list = document.getElementById("Task-List");
    list.innerHTML="";

    tasks.forEach((task,index)=>{
        const li = document.createElement("li");
        li.className="task-card";
        li.innerHTML=`
            <div class="task-left">
                <input type="checkbox" ${task.completed?"checked":""}>
                <p class="${task.completed?'done':''}">${task.text}</p>
            </div>
            <div class="task-right">
                <span class="timer">00:00</span>
                <input type="number" min="1" class="pomodoroInput" value="${Math.floor(task.remaining/60)}" title="Set minutes"/>
                <button class="editBtn">✏️</button>
                <button class="deleteBtn">🗑️</button>
            </div>
        `;

        const timerSpan = li.querySelector(".timer");
        startCountdown(task,timerSpan);

        // تعديل مدة Pomodoro
        const pomodoroInput = li.querySelector(".pomodoroInput");
        pomodoroInput.addEventListener("change",(e)=>{
            const minutes = parseInt(e.target.value);
            if(!isNaN(minutes) && minutes>0){
                task.remaining = minutes*60;
            }
        });

        li.querySelector("input[type='checkbox']").addEventListener("change",(e)=>{
            task.completed = e.target.checked;
            if(e.target.checked){
                li.classList.add("completed");
                const msg = encouragementMessages[Math.floor(Math.random()*encouragementMessages.length)];
                showMessage(msg);
                audio.play();
            } else li.classList.remove("completed");
            saveTasks();
            updateStats();
        });

        li.querySelector(".deleteBtn").addEventListener("click",()=>{
            tasks.splice(index,1);
            saveTasks();
            updateTaskList();
        });

        li.querySelector(".editBtn").addEventListener("click",()=>{
            const newText = prompt("Edit your task:",task.text);
            if(newText){ task.text=newText; saveTasks(); updateTaskList(); }
        });

        list.appendChild(li);
    });

    updateStats();
};

// Drag & Drop
new Sortable(document.getElementById("Task-List"),{
    animation:150,
    onEnd:(evt)=>{
        const movedItem = tasks.splice(evt.oldIndex,1)[0];
        tasks.splice(evt.newIndex,0,movedItem);
        saveTasks();
        updateTaskList();
    }
});

// Dark / Light
