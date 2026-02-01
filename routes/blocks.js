const express = require('express');
const { body, validationResult, param } = require('express-validator');
const { supabase } = require('../config/supabase');
const router = express.Router();

// Validações
const blockDayValidation = [
  body('blocked_date').isDate().withMessage('Data inválida'),
  body('reason').optional().trim().isLength({ max: 255 }).withMessage('Motivo deve ter no máximo 255 caracteres')
];

const blockTimeValidation = [
  body('blocked_date').isDate().withMessage('Data inválida'),
  body('blocked_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Horário inválido'),
  body('reason').optional().trim().isLength({ max: 255 }).withMessage('Motivo deve ter no máximo 255 caracteres')
];

// ===== DIAS BLOQUEADOS =====

// GET /api/blocks/days - Listar dias bloqueados
router.get('/days', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blocked_days')
      .select('*')
      .order('blocked_date', { ascending: true });

    if (error) {
      console.error('Erro ao buscar dias bloqueados:', error);
      return res.status(500).json({ error: 'Erro ao buscar dias bloqueados' });
    }

    res.json(data || []);
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/blocks/days - Bloquear um dia
router.post('/days', blockDayValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { blocked_date, reason } = req.body;

    // Verificar se o dia já está bloqueado
    const { data: existingBlock } = await supabase
      .from('blocked_days')
      .select('id')
      .eq('blocked_date', blocked_date)
      .single();

    if (existingBlock) {
      return res.status(409).json({ error: 'Este dia já está bloqueado' });
    }

    const { data, error } = await supabase
      .from('blocked_days')
      .insert({ blocked_date, reason })
      .select()
      .single();

    if (error) {
      console.error('Erro ao bloquear dia:', error);
      return res.status(500).json({ error: 'Erro ao bloquear dia' });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/blocks/days/:id - Desbloquear um dia
router.delete('/days/:id', [
  param('id').isInt({ min: 1 }).withMessage('ID inválido')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('blocked_days')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao desbloquear dia:', error);
      return res.status(500).json({ error: 'Erro ao desbloquear dia' });
    }

    res.json({ message: 'Dia desbloqueado com sucesso' });
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ===== HORÁRIOS BLOQUEADOS =====

// GET /api/blocks/times - Listar horários bloqueados
router.get('/times', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blocked_times')
      .select('*')
      .order('blocked_date', { ascending: true })
      .order('blocked_time', { ascending: true });

    if (error) {
      console.error('Erro ao buscar horários bloqueados:', error);
      return res.status(500).json({ error: 'Erro ao buscar horários bloqueados' });
    }

    res.json(data || []);
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/blocks/times/by-date/:date - Listar horários bloqueados por data
router.get('/times/by-date/:date', [
  param('date').isDate().withMessage('Data inválida')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { date } = req.params;

    const { data, error } = await supabase
      .from('blocked_times')
      .select('*')
      .eq('blocked_date', date)
      .order('blocked_time', { ascending: true });

    if (error) {
      console.error('Erro ao buscar horários bloqueados por data:', error);
      return res.status(500).json({ error: 'Erro ao buscar horários bloqueados' });
    }

    res.json(data || []);
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/blocks/times - Bloquear um horário específico
router.post('/times', blockTimeValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { blocked_date, blocked_time, reason } = req.body;

    // Verificar se o horário já está bloqueado
    const { data: existingBlock } = await supabase
      .from('blocked_times')
      .select('id')
      .eq('blocked_date', blocked_date)
      .eq('blocked_time', blocked_time)
      .single();

    if (existingBlock) {
      return res.status(409).json({ error: 'Este horário já está bloqueado' });
    }

    // Verificar se existe agendamento neste horário
    const { data: existingAppointment } = await supabase
      .from('appointments')
      .select('id')
      .eq('appointment_date', blocked_date)
      .eq('appointment_time', blocked_time)
      .eq('status', 'scheduled')
      .single();

    if (existingAppointment) {
      return res.status(409).json({ error: 'Já existe um agendamento neste horário' });
    }

    const { data, error } = await supabase
      .from('blocked_times')
      .insert({ blocked_date, blocked_time, reason })
      .select()
      .single();

    if (error) {
      console.error('Erro ao bloquear horário:', error);
      return res.status(500).json({ error: 'Erro ao bloquear horário' });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// DELETE /api/blocks/times/:id - Desbloquear um horário
router.delete('/times/:id', [
  param('id').isInt({ min: 1 }).withMessage('ID inválido')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('blocked_times')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao desbloquear horário:', error);
      return res.status(500).json({ error: 'Erro ao desbloquear horário' });
    }

    res.json({ message: 'Horário desbloqueado com sucesso' });
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ===== BLOQUEIOS POR INTERVALO =====

// POST /api/blocks/days/range - Bloquear intervalo de dias
router.post('/days/range', [
  body('start_date').isDate().withMessage('Data de início inválida'),
  body('end_date').isDate().withMessage('Data de fim inválida'),
  body('reason').optional().trim().isLength({ max: 255 }).withMessage('Motivo deve ter no máximo 255 caracteres')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { start_date, end_date, reason } = req.body;

    // Validar se a data de início é anterior ou igual à data de fim
    if (new Date(start_date) > new Date(end_date)) {
      return res.status(400).json({ error: 'Data de início deve ser anterior ou igual à data de fim' });
    }

    // Gerar array de datas entre start_date e end_date
    const dates = [];
    const currentDate = new Date(start_date);
    const endDate = new Date(end_date);

    while (currentDate <= endDate) {
      dates.push(currentDate.toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Verificar se alguma data já está bloqueada
    const { data: existingBlocks } = await supabase
      .from('blocked_days')
      .select('blocked_date')
      .in('blocked_date', dates);

    if (existingBlocks && existingBlocks.length > 0) {
      const blockedDates = existingBlocks.map(block => block.blocked_date);
      return res.status(409).json({ 
        error: 'Algumas datas já estão bloqueadas', 
        blocked_dates: blockedDates 
      });
    }

    // Inserir todos os dias do intervalo
    const blocksToInsert = dates.map(date => ({
      blocked_date: date,
      reason: reason || `Bloqueio em lote: ${start_date} até ${end_date}`
    }));

    const { data, error } = await supabase
      .from('blocked_days')
      .insert(blocksToInsert)
      .select();

    if (error) {
      console.error('Erro ao bloquear intervalo de dias:', error);
      return res.status(500).json({ error: 'Erro ao bloquear intervalo de dias' });
    }

    res.status(201).json({ 
      message: `${dates.length} dias bloqueados com sucesso`,
      blocked_dates: dates,
      data 
    });
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/blocks/times/range - Bloquear intervalo de horários em uma data
router.post('/times/range', [
  body('blocked_date').isDate().withMessage('Data inválida'),
  body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Horário de início inválido'),
  body('end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Horário de fim inválido'),
  body('reason').optional().trim().isLength({ max: 255 }).withMessage('Motivo deve ter no máximo 255 caracteres')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { blocked_date, start_time, end_time, reason } = req.body;

    // Validar se o horário de início é anterior ao horário de fim
    const startMinutes = timeToMinutes(start_time);
    const endMinutes = timeToMinutes(end_time);

    if (startMinutes >= endMinutes) {
      return res.status(400).json({ error: 'Horário de início deve ser anterior ao horário de fim' });
    }

    // Gerar array de horários entre start_time e end_time (intervalos de 20 minutos)
    const times = [];
    let currentMinutes = startMinutes;

    while (currentMinutes < endMinutes) {
      times.push(minutesToTime(currentMinutes));
      currentMinutes += 20; // Intervalo de 20 minutos
    }

    // Verificar se algum horário já está bloqueado
    const { data: existingBlocks } = await supabase
      .from('blocked_times')
      .select('blocked_time')
      .eq('blocked_date', blocked_date)
      .in('blocked_time', times);

    if (existingBlocks && existingBlocks.length > 0) {
      const blockedTimes = existingBlocks.map(block => block.blocked_time);
      return res.status(409).json({ 
        error: 'Alguns horários já estão bloqueados', 
        blocked_times: blockedTimes 
      });
    }

    // Verificar se existe agendamento em algum horário
    const { data: existingAppointments } = await supabase
      .from('appointments')
      .select('appointment_time')
      .eq('appointment_date', blocked_date)
      .eq('status', 'scheduled')
      .in('appointment_time', times);

    if (existingAppointments && existingAppointments.length > 0) {
      const appointedTimes = existingAppointments.map(apt => apt.appointment_time);
      return res.status(409).json({ 
        error: 'Alguns horários já possuem agendamentos', 
        appointed_times: appointedTimes 
      });
    }

    // Inserir todos os horários do intervalo
    const blocksToInsert = times.map(time => ({
      blocked_date,
      blocked_time: time,
      reason: reason || `Bloqueio em lote: ${start_time} até ${end_time}`
    }));

    const { data, error } = await supabase
      .from('blocked_times')
      .insert(blocksToInsert)
      .select();

    if (error) {
      console.error('Erro ao bloquear intervalo de horários:', error);
      return res.status(500).json({ error: 'Erro ao bloquear intervalo de horários' });
    }

    res.status(201).json({ 
      message: `${times.length} horários bloqueados com sucesso`,
      blocked_times: times,
      data 
    });
  } catch (err) {
    console.error('Erro interno:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Funções auxiliares para conversão de horário
function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

module.exports = router;