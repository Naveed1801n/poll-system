// public/poll.js - user-facing poll page
(function () {
  const React = window.React;
  const ReactDOM = window.ReactDOM;
  const { useState, useEffect, useRef } = React;
  const socket = io();

  function Poll({ pollId = 'group-poll-1' }) {
    const [poll, setPoll] = useState(null);
    const [selected, setSelected] = useState([]);
    const [name, setName] = useState('You');
    const [newOption, setNewOption] = useState('');
    const mountedRef = useRef(false);

    useEffect(() => {
      mountedRef.current = true;
      fetch(`/api/polls/${pollId}`)
        .then(r => r.ok ? r.json() : Promise.reject('not found'))
        .then(data => { if (mountedRef.current) setPoll(data); })
        .catch(()=>{});

      socket.emit('join_poll', pollId);

      const handler = (updated) => {
        if (updated && updated.id === pollId) setPoll(updated);
      };
      socket.on('poll_update', handler);

      return () => {
        mountedRef.current = false;
        socket.off('poll_update', handler);
      };
    }, [pollId]);

    if (!poll) return React.createElement('div', { className: 'p-6 bg-white rounded-2xl shadow' }, 'Loading poll...');

    const allowMultiple = !!poll.allowMultiple;

    const toggle = (idx) => {
      if (allowMultiple) {
        setSelected(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
      } else {
        setSelected(prev => (prev[0] === idx ? [] : [idx]));
      }
    };

    const submitVote = () => {
      if (!selected.length || !name.trim()) return;
      socket.emit('cast_vote', { pollId: poll.id, selections: selected, name: name.trim() });
      setSelected([]);
    };

    const addOption = () => {
      const t = newOption.trim();
      if (!t) return;
      socket.emit('add_option', { pollId: poll.id, text: t });
      setNewOption('');
    };

    const percentFor = (idx) => {
      if (!poll.totalVotes) return 0;
      return Math.round((poll.options[idx].votes / poll.totalVotes) * 100);
    };

    const initials = (n) => {
      if (!n) return '?';
      const p = n.trim().split(/\s+/);
      if (p.length === 1) return p[0][0].toUpperCase();
      return (p[0][0] + p[1][0]).toUpperCase();
    };

    return React.createElement('div', { className: 'bg-white p-4 rounded-2xl shadow' },
      React.createElement('div', { className: 'flex justify-between' },
        React.createElement('div', null,
          React.createElement('h3', { className: 'text-lg font-semibold' }, poll.question),
          React.createElement('p', { className: 'text-sm text-gray-500' }, `${poll.totalVotes} vote${poll.totalVotes !== 1 ? 's' : ''}`)
        ),
        React.createElement('div', { className: 'text-sm text-gray-500' }, allowMultiple ? 'Multiple choice' : 'Single choice')
      ),

      React.createElement('div', { className: 'mt-4 space-y-3' },
        poll.options.map((opt, i) => {
          const voted = opt.voters && opt.voters.includes(name);
          const selClass = selected.includes(i) ? 'border-blue-400 bg-blue-50' : 'border-gray-200';
          return React.createElement('div', {
            key: i,
            className: `p-3 rounded-xl border ${selClass}`,
            onClick: () => toggle(i),
            style: { cursor: 'pointer' }
          },
            React.createElement('div', { className: 'flex items-center justify-between' },
              React.createElement('div', { className: 'flex items-center space-x-3' },
                React.createElement('div', { className: 'flex items-center gap-2' },
                  React.createElement('div', {
                    className: `w-8 h-8 flex items-center justify-center rounded-full text-white font-bold ${voted ? 'bg-green-500' : 'bg-gray-300'}`
                  }, initials(opt.text)),
                  React.createElement('div', null,
                    React.createElement('div', { className: 'font-medium' }, opt.text),
                    React.createElement('div', { className: 'text-xs text-gray-500' }, `${(opt.votes||0)} vote${(opt.votes||0) !== 1 ? 's' : ''}`)
                  )
                )
              ),
              React.createElement('div', { className: 'w-1/2' },
                React.createElement('div', { className: 'w-full bg-gray-100 rounded-full h-2 mt-2' },
                  React.createElement('div', { className: 'h-2 rounded-full', style: { width: `${percentFor(i)}%`, background: 'linear-gradient(90deg,#3b82f6,#7c3aed)' } })
                ),
                React.createElement('div', { className: 'text-xs text-right text-gray-600 mt-1' }, `${percentFor(i)}%`)
              )
            ),
            opt.voters && opt.voters.length > 0 && React.createElement('div', { className: 'flex items-center gap-2 mt-3' },
              opt.voters.slice(0,5).map((v, idx) => React.createElement('div', { key: idx, className: 'w-7 h-7 flex items-center justify-center rounded-full bg-gray-200 text-xs' }, initials(v))),
              opt.voters.length > 5 && React.createElement('div', { className: 'text-xs text-gray-500' }, `+${opt.voters.length - 5}`)
            )
          );
        })
      ),

      React.createElement('div', { className: 'mt-4 flex items-center gap-2' },
        React.createElement('input', { className: 'border rounded-md px-3 py-2 flex-1', value: name, onChange: e => setName(e.target.value), placeholder: 'Your name (appears in voters)' }),
        React.createElement('button', {
          onClick: submitVote,
          className: `px-4 py-2 rounded-lg text-white font-semibold ${selected.length ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'}`,
          disabled: !selected.length
        }, 'Vote')
      ),

      React.createElement('div', { className: 'mt-3 flex gap-2' },
        React.createElement('input', { value: newOption, onChange: e => setNewOption(e.target.value), placeholder: 'Add option', className: 'border rounded-md px-3 py-2 flex-1' }),
        React.createElement('button', { onClick: addOption, className: 'px-4 py-2 rounded-lg bg-green-600 text-white' }, 'Add')
      ),

      React.createElement('div', { className: 'mt-3 text-xs text-gray-500' }, 'Real-time updates via Socket.IO. Server stores poll in data.json.')
    );
  }

  const root = document.getElementById('root');
  ReactDOM.createRoot(root).render(React.createElement(Poll));
})();
