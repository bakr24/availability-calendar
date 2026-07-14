const days = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun"
];

const grid = document.getElementById("calendar-grid");
const counter = document.getElementById("selected-count");

let selectedSlots = JSON.parse(localStorage.getItem("availability")) || {};


function formatHour(hour){
    if(hour===0) 
        return "12 AM";

    if(hour<12)
        return `${hour} AM`;

    if(hour===12) 
        return "12 PM";

    return `${hour-12} PM`;
}


function saveData(){
    if(Object.keys(selectedSlots).length===0){
        localStorage.removeItem("availability");
    }else{
        localStorage.setItem(
            "availability",JSON.stringify(selectedSlots));
    }
}

function updateCounter(){
    let total = 0;
    for(let day in selectedSlots){
        total += selectedSlots[day].length;
    }
    counter.textContent = total;
}


function toggleSlot(day,hour,cell){
    if(!selectedSlots[day]){
        selectedSlots[day]=[];
    }
    const index = selectedSlots[day].indexOf(hour);
    if(index>-1){
        selectedSlots[day].splice(index,1);
        cell.classList.remove("selected");
        cell.setAttribute("aria-pressed","false");

        if(selectedSlots[day].length===0){
            delete selectedSlots[day];
        }
    }
    else{
        selectedSlots[day].push(hour);
        cell.classList.add("selected");
        cell.setAttribute("aria-pressed","true");
    }

    updateCounter();
    saveData();
}


function buildGrid(){

    const empty = document.createElement("div");
    empty.className="header";
    grid.appendChild(empty);
    
    days.forEach(day=>{
        const head=document.createElement("div");
        head.className="header";
        head.textContent=day;
        grid.appendChild(head);

    });


    for(let hour=0;hour<24;hour++){
        const label=document.createElement("div");
        label.className="hour-label";
        label.textContent=formatHour(hour);
        grid.appendChild(label);
        days.forEach(day=>{

            const slot=document.createElement("button");
            slot.className="slot";
            slot.setAttribute("aria-pressed","false");
            slot.title=`${day} ${formatHour(hour)}`;
            slot.dataset.day=day.toLowerCase();
            slot.dataset.hour=hour;

    
            if(
                selectedSlots[day.toLowerCase()] && selectedSlots[day.toLowerCase()].includes(hour)){
                slot.classList.add("selected");
                slot.setAttribute("aria-pressed","true");
            }

            slot.addEventListener("click",()=>{
                toggleSlot(day.toLowerCase(),hour,slot);
            });

        
            slot.addEventListener("keydown",(e)=>{
                if(e.key==="Enter" || e.key===" "){
                    e.preventDefault();
                    toggleSlot(
                        day.toLowerCase(),
                        hour,
                        slot
                    );
                }
            });
            grid.appendChild(slot);
        });
    }
    updateCounter();
}


document.getElementById("clear-btn")
.addEventListener("click",()=>{
    selectedSlots={};
    localStorage.removeItem("availability");
    document.querySelectorAll(".slot").forEach(slot=>{
        slot.classList.remove("selected");
        slot.setAttribute("aria-pressed","false");
    });
    updateCounter();
});

document.getElementById("export-btn").addEventListener("click", () => {

    const data = JSON.stringify(selectedSlots, null, 2);

    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "availability.json";
    link.click();

    URL.revokeObjectURL(url);

});



buildGrid();