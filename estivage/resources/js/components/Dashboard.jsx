import React from 'react';

function Dashboard() {
  return React.createElement(
    'div', 
    { style: { padding: '20px', maxWidth: '1200px', margin: '0 auto' } },
    React.createElement('h1', { style: { color: '#4a5568', marginBottom: '20px' } }, 'Tableau de bord'),
    
    React.createElement(
      'div', 
      { 
        style: { 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
          gap: '20px', 
          marginBottom: '30px' 
        } 
      },
      React.createElement(
        'div', 
        { 
          style: { 
            background: 'white', 
            padding: '20px', 
            borderRadius: '8px', 
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' 
          } 
        },
        React.createElement('h2', { style: { fontSize: '18px', marginBottom: '10px' } }, 'Tâches'),
        React.createElement('p', null, 'Liste des tâches à faire')
      ),
      
      React.createElement(
        'div', 
        { 
          style: { 
            background: 'white', 
            padding: '20px', 
            borderRadius: '8px', 
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' 
          } 
        },
        React.createElement('h2', { style: { fontSize: '18px', marginBottom: '10px' } }, 'Graphique'),
        React.createElement(
          'div', 
          { 
            style: { 
              height: '200px', 
              background: '#f7fafc', 
              borderRadius: '4px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            } 
          },
          'Graphique ici'
        )
      )
    )
  );
}

export default Dashboard;
