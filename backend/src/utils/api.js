export const sendSuccess = (res, data, statusCode = 200) => {
  res.status(statusCode).json({ status: 'success', data });
};

export const sendPaginated = (res, data, meta, statusCode = 200) => {
  res.status(statusCode).json({ data, meta });
};
