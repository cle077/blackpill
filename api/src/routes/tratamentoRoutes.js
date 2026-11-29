import express from 'express';
import {
  criarTratamento,
  listarTratamentos,
  atualizarTratamento,
  deletarTratamento,
  atualizarStatusTratamento,
} from '../controllers/tratamentoController.js';
import {
  atualizarStatusDose,
  buscarAgendaDoDia,
  buscarResumoCalendario,
} from '../controllers/registroDoseController.js';

import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authMiddleware);

router.post('/', criarTratamento);
router.get('/', listarTratamentos);

router.get('/agenda', buscarAgendaDoDia);
router.get('/calendario', buscarResumoCalendario);
router.patch('/doses/:idDose', atualizarStatusDose);

router.put('/:id', atualizarTratamento);
router.delete('/:id', deletarTratamento);
router.patch('/:id/status', atualizarStatusTratamento);

export default router;