const API_URL = "/api/workouts";

document.addEventListener("DOMContentLoaded", () => {
  const workoutTableBody = document.querySelector("#workoutTable tbody");
  const workoutForm = document.querySelector("#workoutForm");

  // Load workouts
  async function loadWorkouts() {
    const res = await fetch(API_URL);
    const workouts = await res.json();
    workoutTableBody.innerHTML = "";
    workouts.forEach(w => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${w.id}</td>
        <td>${w.user}</td>
        <td>${w.type}</td>
        <td>${w.duration}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-warning me-2" onclick="editWorkout(${w.id}, '${w.user}', '${w.type}', '${w.duration}')">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteWorkout(${w.id})">Delete</button>
        </td>
      `;
      workoutTableBody.appendChild(row);
    });
  }

  // Add new workout
  workoutForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = document.querySelector("#user").value;
    const type = document.querySelector("#type").value;
    const duration = document.querySelector("#duration").value;

    await fetch(API_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ user, type, duration })
    });

    workoutForm.reset();
    loadWorkouts();
  });

  // Delete workout
  window.deleteWorkout = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadWorkouts();
  };

  // Edit workout (prefill form)
  window.editWorkout = (id, user, type, duration) => {
    document.querySelector("#user").value = user;
    document.querySelector("#type").value = type;
    document.querySelector("#duration").value = duration;

    workoutForm.onsubmit = async (e) => {
      e.preventDefault();
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          user: document.querySelector("#user").value,
          type: document.querySelector("#type").value,
          duration: document.querySelector("#duration").value
        })
      });
      workoutForm.reset();
      workoutForm.onsubmit = addHandler; // reset to add
      loadWorkouts();
    };
  };

  // Save default handler for add
  const addHandler = workoutForm.onsubmit;

  loadWorkouts();
});
