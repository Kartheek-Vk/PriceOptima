export const validate = (schema) => (req, res, next) => {
  const parsed = {
    body: schema.body ? schema.body.parse(req.body) : req.body,
    query: schema.query ? schema.query.parse(req.query) : req.query,
    params: schema.params ? schema.params.parse(req.params) : req.params
  };

  req.body = parsed.body;
  req.query = parsed.query;
  req.params = parsed.params;
  next();
};
