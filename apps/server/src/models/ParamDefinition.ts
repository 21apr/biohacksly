import mongoose from 'mongoose';

const ParamDefinitionSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },

  type: { type: String, enum: ['group', 'parameter'], default: 'parameter' },

  dataType: {
    type: String,
    enum: ['number', 'boolean', 'string', 'scale', 'time'],
    required: function(this: any) {
      return this.type === 'parameter';
    }
  },

  aiContext: String,

  scaleLabels: Map,

  isActive: { type: Boolean, default: false }
});

export const ParamDefinition = mongoose.model('ParamDefinition', ParamDefinitionSchema);