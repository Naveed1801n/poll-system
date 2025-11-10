<script src="https://cdn.socket.io/4.7.5/socket.io.min.js"></script>
<script>
  const socket = io();

  socket.on("pollData", (data) => {
    document.getElementById("adminQuestion").innerText = data.question;
    const results = document.getElementById("results");
    results.innerHTML = "";
    data.options.forEach(opt => {
      const div = document.createElement("div");
      div.textContent = `${opt.text}: ${opt.votes} votes`;
      results.appendChild(div);
    });
  });
</script>
