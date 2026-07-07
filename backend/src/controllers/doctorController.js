const Doctor = require("../models/Doctor");
const { success, error } = require("../utils/apiResponse");

exports.getAllDoctors = async (req, res) => {
  const { specialty, search } = req.query;
  const query = { isActive: true };

  if (specialty) query.specialtyEn = { $regex: specialty, $options: "i" };
  if (search)    query.$or = [
    { nameEn: { $regex: search, $options: "i" } },
    { name:   { $regex: search, $options: "i" } },
    { specialtyEn: { $regex: search, $options: "i" } },
  ];

  const doctors = await Doctor.find(query).sort({ rating: -1 });
  success(res, { doctors, total: doctors.length });
};

exports.getDoctorById = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor || !doctor.isActive) return error(res, "Doctor not found.", 404);
  success(res, { doctor });
};
