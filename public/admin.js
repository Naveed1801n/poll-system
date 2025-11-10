// public/admin.js - admin dashboard receiving live updates
(function () {
  const React = window.React;
  const ReactDOM = window.ReactDOM;
  const { useState, useEffect } = React;
  const socket = io();

  function Admin({ pollId = 'group-poll-1' }) {
    const [poll, setPoll] = useState(null);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
      // join admin room
      socket.emit('join_admin', pollId);

      socket.on('admin_update', (updated) => {
        setPoll(updated);
        // push a short notification
        const lastAction = `Update: totalVotes=${updated.totalVotes}`;
        setNotifications(n => [lastAction, ...n].slice(0, 10));
      });

      return () => {
        socket.off('admin_update');
      };
    }, [pollId]);

    if (!poll) return React.createElement('div', { className: 'p-6 bg-white rounded shadow' }, 'Waiting for poll data...');

    return React.createElement('div', { className: 'space-y-6' },
      React.createElement('div', { className: 'bg-white p-4 rounded shadow' },
        React.createElement('h2', { className: 'text-xl font-semibold' }, 'Admin Dashboard'),
        React.createElement('p', { className: 'text-sm text-gray-600' }, `Poll: ${poll.question}`),
        React.createElement('p', { className: 'text-sm text-gray-600' }, `Total votes: ${poll.totalVotes}`)
      ),

      React.createElement('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
        poll.options.map((opt, i) => React.createElement('div', { key: i, className: 'bg-white p-4 rounded shadow' },
          React.createElement('div', { className: 'flex items-center justify-between' },
            React.createElement('div', null,
              React.createElement('div', { className: 'font-medium' }, opt.text),
              React.createElement('div', { className: 'text-sm text-gray-500' }, `${opt.votes || 0} vote${(opt.votes||0) !== 1 ? 's' : ''}`)
            ),
            React.createElement('div', { className: 'text-sm text-gray-600' }, `${poll.totalVotes ? Math.round(((opt.votes||0)/poll.totalVotes)*100) : 0}%`)
          ),
          React.createElement('div', { className: 'mt-3 text-xs text-gray-500' }, opt.voters && opt.voters.length ? `Voters: ${opt.voters.join(', ')}` : 'No voters yet')
        ))
      ),

      React.createElement('div', { className: 'bg-white p-4 rounded shadow' },
        React.createElement('h3', { className: 'font-semibold' }, 'Notifications (recent)'),
        React.createElement('ul', { className: 'list-disc pl-5 mt-2 text-sm text-gray-700' },
          notifications.map((n, idx) => React.createElement('li', { key: idx }, n))
        )
      )
    );
  }

  const root = document.getElementById('admin-root');
  ReactDOM.createRoot(root).render(React.createElement(Admin));
})();
