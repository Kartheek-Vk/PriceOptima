import { Prediction } from '../models/prediction-model.js';

export const storePrediction = async ({
  organizationId,
  productId = null,
  type,
  input,
  output,
  confidence = null,
  modelVersion,
  inputSnapshot,
  latencyMs,
  reasoning,
  createdBy
}) => {
  return Prediction.create({
    organizationId,
    productId,
    type,
    input,
    output,
    confidence,
    modelVersion,
    inputSnapshot,
    latencyMs,
    reasoning,
    createdBy
  });
};
