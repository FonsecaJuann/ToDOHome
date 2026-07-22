import { useState, useEffect } from 'react'

function App() {
  const [peptides, setPeptides] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    unit: 'mcg',
    frequency: '',
    startDate: '',
    endDate: '',
    notes: ''
  })

  // Cargar datos del localStorage al iniciar
  useEffect(() => {
    const savedPeptides = localStorage.getItem('peptideRecords')
    if (savedPeptides) {
      setPeptides(JSON.parse(savedPeptides))
    }
  }, [])

  // Guardar en localStorage cuando cambian los registros
  useEffect(() => {
    localStorage.setItem('peptideRecords', JSON.stringify(peptides))
  }, [peptides])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.dosage || !formData.frequency || !formData.startDate) {
      alert('Por favor completa los campos obligatorios')
      return
    }

    const newRecord = {
      id: Date.now(),
      ...formData,
      createdAt: new Date().toISOString()
    }

    setPeptides(prev => [newRecord, ...prev])
    
    // Resetear formulario
    setFormData({
      name: '',
      dosage: '',
      unit: 'mcg',
      frequency: '',
      startDate: '',
      endDate: '',
      notes: ''
    })
  }

  const deleteRecord = (id) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      setPeptides(prev => prev.filter(p => p.id !== id))
    }
  }

  // Calcular estadísticas
  const totalRecords = peptides.length
  const activePeptides = peptides.filter(p => {
    if (!p.endDate) return true
    return new Date(p.endDate) >= new Date()
  }).length
  const uniquePeptides = new Set(peptides.map(p => p.name.toLowerCase())).size

  return (
    <div className="container">
      <h1>🧬 Peptide Tracker</h1>
      
      {/* Estadísticas */}
      <div className="stats">
        <div className="stat-card">
          <div className="stat-number">{totalRecords}</div>
          <div className="stat-label">Total Registros</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{activePeptides}</div>
          <div className="stat-label">Péptidos Activos</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{uniquePeptides}</div>
          <div className="stat-label">Péptidos Únicos</div>
        </div>
      </div>

      {/* Formulario */}
      <div className="form-section">
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Nuevo Registro</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nombre del Péptido *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Ej: BPC-157, TB-500, CJC-1295..."
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label htmlFor="dosage">Dosis *</label>
              <input
                type="number"
                id="dosage"
                name="dosage"
                value={formData.dosage}
                onChange={handleInputChange}
                placeholder="Ej: 250"
                step="any"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="unit">Unidad</label>
              <select
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
              >
                <option value="mcg">mcg (microgramos)</option>
                <option value="mg">mg (miligramos)</option>
                <option value="iu">IU (Unidades Internacionales)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="frequency">Frecuencia *</label>
            <input
              type="text"
              id="frequency"
              name="frequency"
              value={formData.frequency}
              onChange={handleInputChange}
              placeholder="Ej: Una vez al día, Cada 12 horas, 3 veces por semana..."
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label htmlFor="startDate">Fecha de Inicio *</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endDate">Fecha de Fin (opcional)</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notas Adicionales</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Efectos secundarios, observaciones, etc."
              rows="3"
            />
          </div>

          <button type="submit">Guardar Registro</button>
        </form>
      </div>

      {/* Tabla de registros */}
      <div className="table-section">
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Historial de Registros</h2>
        
        {peptides.length === 0 ? (
          <div className="empty-state">
            <p>No hay registros aún. ¡Comienza agregando tu primer péptido!</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Péptido</th>
                <th>Dosis</th>
                <th>Frecuencia</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Notas</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {peptides.map(peptide => (
                <tr key={peptide.id}>
                  <td><strong>{peptide.name}</strong></td>
                  <td>{peptide.dosage} {peptide.unit}</td>
                  <td>{peptide.frequency}</td>
                  <td>{new Date(peptide.startDate).toLocaleDateString('es-ES')}</td>
                  <td>{peptide.endDate ? new Date(peptide.endDate).toLocaleDateString('es-ES') : '-'}</td>
                  <td>{peptide.notes || '-'}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => deleteRecord(peptide.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default App
