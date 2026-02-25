import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  const [majors, setMajors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    major: ''
  });


  const fetchStudents = () => {
    fetch('http://localhost:3000/index')
      .then((res) => res.json())
      .then((data) => {
        setStudents(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to fetch students');
        setLoading(false);
      });
  };

  const fetchMajors = () => {
    fetch('http://localhost:3000/major')
      .then(res => res.json())
      .then(data => setMajors(Array.isArray(data) ? data : []))
      .catch(() => setMajors([]));
  };
  useEffect(() => {
    fetchStudents();
    fetchMajors();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckIn = async () => {
    setFormError('');
    if(!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim() || !formData.major){
      setFormError('All fields are required!')
      return;
    }
    if(!formData.email.endsWith('.edu')){
      setFormError('Email must be a valid .edu address');
      return;
    }
    try {
      const res = await fetch('http://localhost:3000/checkin', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          major: formData.major
        })
      });
      const data = await res.json();
      if(!res.ok){
        setFormError(data.error || 'Failed to check in');
        return;
      }
      setFormData({ firstName: '', lastName: '', email: '', major: ''});
      fetchStudents();
      setShowHistory(true);
    }catch(err){
      setFormError('Something went wrong');
    }
  };
  

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div className="container app-shell">
      {!showHistory ? (
        <div className="checkin-card">
          <h1>Student Check-in</h1>
          <p className="checkin-subtitle">Enter your details to check in.</p>
          {formError && <p className="form-error">{formError}</p>}
          <input
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
          />
          <input
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
          />
          <input
            name="email"
            placeholder="Email (.edu)"
            value={formData.email}
            onChange={handleChange}
          />
          <select
            name="major"
            value={formData.major}
            onChange={handleChange}
          >
            <option value="">Select Major</option>
            {majors.map((m, i) => (
              <option key={i} value={m}>{m}</option>
            ))}
          </select>
          <button onClick={handleCheckIn}>Check In</button>
        </div>
      ) : (
        <div className="history-panel">
          <h1>Previous Check-ins</h1>
          <button className="secondary-btn" onClick={() => setShowHistory(false)}>
            New Check In
          </button>
          <table>
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Major</th>
                <th>Last Check-in</th>
                <th>Times Checked In</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>{student.first_name}</td>
                  <td>{student.last_name}</td>
                  <td>{student.email}</td>
                  <td>{student.major}</td>
                  <td>{new Date(student.check_in_time).toLocaleString()}</td>
                  <td>{student.check_in_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
