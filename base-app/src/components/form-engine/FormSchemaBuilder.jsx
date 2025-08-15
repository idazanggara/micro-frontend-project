import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/toast';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Copy, 
  Download, 
  Upload,
  Eye,
  Code,
  Settings,
  Move,
  GripVertical,
  FileJson,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import SchemaFormRenderer from './SchemaFormRenderer';

const FIELD_TYPES = [
  { value: 'string', label: 'Text', icon: '📝' },
  { value: 'email', label: 'Email', icon: '📧' },
  { value: 'number', label: 'Number', icon: '🔢' },
  { value: 'integer', label: 'Integer', icon: '#️⃣' },
  { value: 'boolean', label: 'Boolean', icon: '✅' },
  { value: 'date', label: 'Date', icon: '📅' },
  { value: 'textarea', label: 'Long Text', icon: '📄' },
  { value: 'select', label: 'Select', icon: '📋' },
  { value: 'multiselect', label: 'Multi Select', icon: '☑️' },
  { value: 'radio', label: 'Radio Group', icon: '🔘' },
  { value: 'checkbox', label: 'Checkbox Group', icon: '☑️' }
];

const FormSchemaBuilder = ({ 
  initialSchema = null, 
  onSchemaChange,
  onSave,
  className = "" 
}) => {
  const { addToast } = useToast();
  const [schema, setSchema] = useState(initialSchema || {
    title: 'New Form',
    description: '',
    type: 'object',
    properties: {},
    required: []
  });

  const [selectedField, setSelectedField] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const updateSchema = useCallback((newSchema) => {
    setSchema(newSchema);
    onSchemaChange?.(newSchema);
  }, [onSchemaChange]);

  // Schema metadata handlers
  const updateSchemaMetadata = (field, value) => {
    const newSchema = { ...schema, [field]: value };
    updateSchema(newSchema);
  };

  // Field management
  const addField = (fieldType) => {
    const fieldId = `field_${Date.now()}`;
    let newField = {
      type: fieldType === 'email' ? 'string' : fieldType,
      title: `New ${fieldType} Field`,
      description: ''
    };

    // Special configurations for different field types
    switch (fieldType) {
      case 'email':
        newField.format = 'email';
        break;
      case 'date':
        newField.type = 'string';
        newField.format = 'date';
        break;
      case 'textarea':
        newField.type = 'string';
        newField.maxLength = 1000;
        break;
      case 'select':
      case 'radio':
        newField.type = 'string';
        newField.enum = ['Option 1', 'Option 2', 'Option 3'];
        break;
      case 'multiselect':
      case 'checkbox':
        newField.type = 'array';
        newField.items = { type: 'string' };
        newField.enum = ['Option 1', 'Option 2', 'Option 3'];
        break;
    }

    const newSchema = {
      ...schema,
      properties: {
        ...schema.properties,
        [fieldId]: newField
      }
    };

    updateSchema(newSchema);
    setSelectedField(fieldId);
  };

  const updateField = (fieldId, updates) => {
    const newSchema = {
      ...schema,
      properties: {
        ...schema.properties,
        [fieldId]: {
          ...schema.properties[fieldId],
          ...updates
        }
      }
    };

    updateSchema(newSchema);
  };

  const deleteField = (fieldId) => {
    const { [fieldId]: deleted, ...remainingProperties } = schema.properties;
    const newRequired = schema.required.filter(req => req !== fieldId);

    const newSchema = {
      ...schema,
      properties: remainingProperties,
      required: newRequired
    };

    updateSchema(newSchema);
    
    if (selectedField === fieldId) {
      setSelectedField(null);
    }
  };

  const toggleRequired = (fieldId) => {
    const isRequired = schema.required.includes(fieldId);
    const newRequired = isRequired 
      ? schema.required.filter(req => req !== fieldId)
      : [...schema.required, fieldId];

    updateSchema({ ...schema, required: newRequired });
  };

  const duplicateField = (fieldId) => {
    const originalField = schema.properties[fieldId];
    const newFieldId = `${fieldId}_copy_${Date.now()}`;
    
    const newSchema = {
      ...schema,
      properties: {
        ...schema.properties,
        [newFieldId]: {
          ...originalField,
          title: `${originalField.title} (Copy)`
        }
      }
    };

    updateSchema(newSchema);
    setSelectedField(newFieldId);
  };

  // Import/Export handlers
  const exportSchema = () => {
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${schema.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_schema.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Schema exported successfully');
  };

  const importSchema = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedSchema = JSON.parse(e.target.result);
        updateSchema(importedSchema);
        toast.success('Schema imported successfully');
      } catch (error) {
        toast.error('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const validateSchema = () => {
    const errors = [];
    
    if (!schema.title?.trim()) {
      errors.push('Form title is required');
    }
    
    if (Object.keys(schema.properties).length === 0) {
      errors.push('At least one field is required');
    }

    Object.entries(schema.properties).forEach(([fieldId, field]) => {
      if (!field.title?.trim()) {
        errors.push(`Field "${fieldId}" needs a title`);
      }
    });

    return errors;
  };

  const handleSave = () => {
    console.log('Save button clicked!', schema);
    const errors = validateSchema();
    console.log('Validation errors:', errors);
    
    if (errors.length > 0) {
      addToast({
        title: "Validation Error",
        description: `Please fix the following errors:\n${errors.join('\n')}`
      });
      return;
    }

    console.log('Calling onSave with schema:', schema);
    onSave?.(schema);
    addToast({
      title: "Success",
      description: "Schema saved successfully"
    });
  };

  // Render field list
  const renderFieldList = () => (
    <div className="space-y-2">
      {Object.entries(schema.properties).map(([fieldId, field]) => (
        <Card 
          key={fieldId}
          className={`p-3 cursor-pointer transition-colors ${
            selectedField === fieldId ? 'ring-2 ring-primary' : 'hover:bg-muted/50'
          }`}
          onClick={() => setSelectedField(fieldId)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="font-medium">{field.title || fieldId}</div>
                <div className="text-sm text-muted-foreground">
                  {field.type}
                  {field.format && ` (${field.format})`}
                  {schema.required.includes(fieldId) && (
                    <Badge variant="secondary" className="ml-2">Required</Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateField(fieldId);
                }}
              >
                <Copy className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteField(fieldId);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
      
      {Object.keys(schema.properties).length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Settings className="h-8 w-8 mx-auto mb-2" />
          <p>No fields added yet</p>
          <p className="text-sm">Add your first field to get started</p>
        </div>
      )}
    </div>
  );

  // Render field editor
  const renderFieldEditor = () => {
    if (!selectedField || !schema.properties[selectedField]) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          <Edit3 className="h-8 w-8 mx-auto mb-2" />
          <p>Select a field to edit its properties</p>
        </div>
      );
    }

    const field = schema.properties[selectedField];
    const isRequired = schema.required.includes(selectedField);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Field Properties</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelectedField(null)}
          >
            Close
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="fieldTitle">Field Title</Label>
            <Input
              id="fieldTitle"
              value={field.title || ''}
              onChange={(e) => updateField(selectedField, { title: e.target.value })}
              placeholder="Enter field title"
            />
          </div>

          <div>
            <Label htmlFor="fieldDescription">Description</Label>
            <Textarea
              id="fieldDescription"
              value={field.description || ''}
              onChange={(e) => updateField(selectedField, { description: e.target.value })}
              placeholder="Optional field description"
              rows={2}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={isRequired}
              onCheckedChange={() => toggleRequired(selectedField)}
            />
            <Label>Required field</Label>
          </div>

          {/* Type-specific options */}
          {(field.type === 'string' && (field.enum || field.format !== 'email')) && (
            <>
              <div>
                <Label htmlFor="minLength">Minimum Length</Label>
                <Input
                  id="minLength"
                  type="number"
                  value={field.minLength || ''}
                  onChange={(e) => updateField(selectedField, { 
                    minLength: e.target.value ? parseInt(e.target.value) : undefined 
                  })}
                />
              </div>
              <div>
                <Label htmlFor="maxLength">Maximum Length</Label>
                <Input
                  id="maxLength"
                  type="number"
                  value={field.maxLength || ''}
                  onChange={(e) => updateField(selectedField, { 
                    maxLength: e.target.value ? parseInt(e.target.value) : undefined 
                  })}
                />
              </div>
            </>
          )}

          {(field.type === 'number' || field.type === 'integer') && (
            <>
              <div>
                <Label htmlFor="minimum">Minimum Value</Label>
                <Input
                  id="minimum"
                  type="number"
                  value={field.minimum || ''}
                  onChange={(e) => updateField(selectedField, { 
                    minimum: e.target.value ? Number(e.target.value) : undefined 
                  })}
                />
              </div>
              <div>
                <Label htmlFor="maximum">Maximum Value</Label>
                <Input
                  id="maximum"
                  type="number"
                  value={field.maximum || ''}
                  onChange={(e) => updateField(selectedField, { 
                    maximum: e.target.value ? Number(e.target.value) : undefined 
                  })}
                />
              </div>
            </>
          )}

          {(field.enum || field.type === 'array') && (
            <div>
              <Label htmlFor="options">Options (one per line)</Label>
              <Textarea
                id="options"
                value={(field.enum || []).join('\n')}
                onChange={(e) => updateField(selectedField, { 
                  enum: e.target.value.split('\n').filter(option => option.trim())
                })}
                placeholder="Option 1&#10;Option 2&#10;Option 3"
                rows={4}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Form Schema Builder</h2>
          <p className="text-muted-foreground">Create dynamic forms with JSON Schema</p>
        </div>
        
        <div className="flex items-center gap-2">
          <input
            type="file"
            accept=".json"
            onChange={importSchema}
            className="hidden"
            id="import-schema"
          />
          <Button variant="outline" onClick={() => document.getElementById('import-schema').click()}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          
          <Button variant="outline" onClick={exportSchema}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          
          <Button variant="outline" onClick={() => setShowCode(!showCode)}>
            <Code className="h-4 w-4 mr-2" />
            {showCode ? 'Hide Code' : 'Show Code'}
          </Button>
          
          <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
            <Eye className="h-4 w-4 mr-2" />
            {showPreview ? 'Hide Preview' : 'Preview'}
          </Button>
          
          <Button 
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-6"
            size="lg"
          >
            <FileJson className="h-4 w-4 mr-2" />
            Save Schema
          </Button>
        </div>
      </div>

      {/* Schema Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Form Settings</CardTitle>
          <CardDescription>Configure basic form properties</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="formTitle">Form Title</Label>
            <Input
              id="formTitle"
              value={schema.title || ''}
              onChange={(e) => updateSchemaMetadata('title', e.target.value)}
              placeholder="Enter form title"
            />
          </div>
          
          <div>
            <Label htmlFor="formDescription">Form Description</Label>
            <Input
              id="formDescription"
              value={schema.description || ''}
              onChange={(e) => updateSchemaMetadata('description', e.target.value)}
              placeholder="Optional form description"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-12 gap-6">
        {/* Field Types Panel */}
        <div className="col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Field Types</CardTitle>
              <CardDescription>Drag or click to add fields</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2">
                {FIELD_TYPES.map((fieldType) => (
                  <Button
                    key={fieldType.value}
                    variant="outline"
                    size="sm"
                    onClick={() => addField(fieldType.value)}
                    className="justify-start"
                  >
                    <span className="mr-2">{fieldType.icon}</span>
                    {fieldType.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fields List */}
        <div className="col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Form Fields</CardTitle>
              <CardDescription>
                {Object.keys(schema.properties).length} field(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderFieldList()}
            </CardContent>
          </Card>
        </div>

        {/* Field Editor */}
        <div className="col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Field Editor</CardTitle>
              <CardDescription>Configure field properties</CardDescription>
            </CardHeader>
            <CardContent>
              {renderFieldEditor()}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Code View */}
      {showCode && (
        <Card>
          <CardHeader>
            <CardTitle>JSON Schema</CardTitle>
            <CardDescription>Generated schema for your form</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-md text-sm overflow-auto max-h-96">
              {JSON.stringify(schema, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Preview */}
      {showPreview && (
        <Card>
          <CardHeader>
            <CardTitle>Form Preview</CardTitle>
            <CardDescription>See how your form will look to users</CardDescription>
          </CardHeader>
          <CardContent>
            <SchemaFormRenderer
              schema={schema}
              onSubmit={(data) => {
                console.log('Form submitted:', data);
                toast.success('Form preview submitted successfully');
              }}
              showPreview={false}
            />
          </CardContent>
        </Card>
      )}

      {/* Validation Errors */}
      {validateSchema().length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Schema validation errors:</strong>
            <ul className="list-disc list-inside mt-2">
              {validateSchema().map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default FormSchemaBuilder;