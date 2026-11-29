import React from 'react';

import CalendarScreen from './CalendarScreen';

// A aba Agenda exibe o calendário ligado aos tratamentos cadastrados.
export default function AgendaScreen({ onVoltar }) {
  return <CalendarScreen onVoltar={onVoltar} />;
}
