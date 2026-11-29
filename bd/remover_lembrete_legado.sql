-- Execute este script UMA vez em bancos já existentes para remover o sistema antigo de lembretes.
-- Os tratamentos (tratamento, tratamento_remedio, horario_remedio, dose) não são afetados.
DROP TABLE IF EXISTS `lembrete_legado`;
