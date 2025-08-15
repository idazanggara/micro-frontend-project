import { useState, useEffect, useMemo, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { 
  AlertCircle, 
  CheckCircle, 
  Save, 
  RotateCcw, 
  Eye, 
  EyeOff,
  FileText,
  Calendar,
  Hash,
  Type,
  ToggleLeft,
  List,
  CheckSquare
} from 'lucide-react';
import { platformSDK } from '../../shared/sdk/index.js';

// JSON Schema to Zod converter
const convertJSONSchemaToZod = (schema) => {
  if (!schema || typeof schema !== 'object') {
    return z.any();
  }

  const { type, properties, required = [], items, enum: enumValues } = schema;

  switch (type) {
    case 'string':
      let stringSchema = z.string();
      if (schema.format === 'email') stringSchema = stringSchema.email();
      if (schema.format === 'url') stringSchema = stringSchema.url();
      if (schema.minLength) stringSchema = stringSchema.min(schema.minLength);
      if (schema.maxLength) stringSchema = stringSchema.max(schema.maxLength);
      if (enumValues) stringSchema = z.enum(enumValues);
      return stringSchema;
      
    case 'number':
    case 'integer':
      let numberSchema = type === 'integer' ? z.number().int() : z.number();
      if (schema.minimum !== undefined) numberSchema = numberSchema.min(schema.minimum);
      if (schema.maximum !== undefined) numberSchema = numberSchema.max(schema.maximum);
      return numberSchema;
      
    case 'boolean':
      return z.boolean();
      
    case 'array':
      const itemSchema = items ? convertJSONSchemaToZod(items) : z.any();
      let arraySchema = z.array(itemSchema);
      if (schema.minItems) arraySchema = arraySchema.min(schema.minItems);
      if (schema.maxItems) arraySchema = arraySchema.max(schema.maxItems);
      return arraySchema;
      
    case 'object':
      if (!properties) return z.object({});
      
      const zodSchema = {};
      Object.entries(properties).forEach(([key, propSchema]) => {
        let fieldSchema = convertJSONSchemaToZod(propSchema);
        if (!required.includes(key)) {
          fieldSchema = fieldSchema.optional();
        }
        zodSchema[key] = fieldSchema;
      });
      
      return z.object(zodSchema);
      
    default:
      return z.any();
  }
};

// Field type icons
const getFieldIcon = (type, format) => {
  const iconProps = { className: "h-4 w-4" };
  
  switch (type) {
    case 'string':
      if (format === 'email') return <Type {...iconProps} />;
      if (format === 'date') return <Calendar {...iconProps} />;
      return <Type {...iconProps} />;
    case 'number':
    case 'integer':
      return <Hash {...iconProps} />;
    case 'boolean':
      return <ToggleLeft {...iconProps} />;
    case 'array':
      return <List {...iconProps} />;
    default:
      return <FileText {...iconProps} />;
  }
};

// Field renderer component
const FieldRenderer = ({ 
  schema, 
  fieldName, 
  control, 
  errors, 
  watch,
  setValue 
}) => {
  const fieldValue = watch(fieldName);
  const error = errors[fieldName];
  const { type, title, description, format, enum: enumValues, properties, items } = schema;

  const renderField = () => {
    switch (type) {
      case 'string':
        if (format === 'email') {
          return (
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="email"
                  placeholder={`Enter ${title?.toLowerCase() || fieldName}`}
                  className={error ? 'border-red-500' : ''}
                />
              )}
            />
          );
        }
        
        if (format === 'date') {
          return (
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select date"
                  className={error ? 'border-red-500' : ''}
                />
              )}
            />
          );
        }
        
        if (enumValues) {
          return (
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={error ? 'border-red-500' : ''}>
                    <SelectValue placeholder={`Select ${title?.toLowerCase() || fieldName}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {enumValues.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          );
        }
        
        if (schema.maxLength && schema.maxLength > 100) {
          return (
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  placeholder={`Enter ${title?.toLowerCase() || fieldName}`}
                  className={error ? 'border-red-500' : ''}
                  rows={4}
                />
              )}
            />
          );
        }
        
        return (
          <Controller
            name={fieldName}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder={`Enter ${title?.toLowerCase() || fieldName}`}
                className={error ? 'border-red-500' : ''}
              />
            )}
          />
        );

      case 'number':
      case 'integer':
        return (
          <Controller
            name={fieldName}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="number"
                step={type === 'integer' ? '1' : 'any'}
                placeholder={`Enter ${title?.toLowerCase() || fieldName}`}
                className={error ? 'border-red-500' : ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? undefined : Number(e.target.value);
                  field.onChange(value);
                }}
              />
            )}
          />
        );

      case 'boolean':
        return (
          <Controller
            name={fieldName}
            control={control}
            render={({ field }) => (
              <div className="flex items-center space-x-2">
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className={error ? 'border-red-500' : ''}
                />
                <Label>{field.value ? 'Yes' : 'No'}</Label>
              </div>
            )}
          />
        );

      case 'array':
        if (enumValues) {
          // Checkbox group for array of enums
          return (
            <Controller
              name={fieldName}
              control={control}
              render={({ field }) => (
                <div className="space-y-2">
                  {enumValues.map((option) => (
                    <div key={option} className="flex items-center space-x-2">
                      <Checkbox
                        checked={field.value?.includes(option) || false}
                        onCheckedChange={(checked) => {
                          const currentValue = field.value || [];
                          if (checked) {
                            field.onChange([...currentValue, option]);
                          } else {
                            field.onChange(currentValue.filter(v => v !== option));
                          }
                        }}
                      />
                      <Label>{option}</Label>
                    </div>
                  ))}
                </div>
              )}
            />
          );
        }
        
        // Dynamic array input
        return (
          <div className="space-y-2">
            {(fieldValue || []).map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  value={item}
                  onChange={(e) => {
                    const newArray = [...(fieldValue || [])];
                    newArray[index] = e.target.value;
                    setValue(fieldName, newArray);
                  }}
                  placeholder={`${title || fieldName} ${index + 1}`}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newArray = (fieldValue || []).filter((_, i) => i !== index);
                    setValue(fieldName, newArray);
                  }}
                >
                  Remove
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const newArray = [...(fieldValue || []), ''];
                setValue(fieldName, newArray);
              }}
            >
              Add Item
            </Button>
          </div>
        );

      default:
        return (
          <Controller
            name={fieldName}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder={`Enter ${title?.toLowerCase() || fieldName}`}
                className={error ? 'border-red-500' : ''}
              />
            )}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {getFieldIcon(type, format)}
        <Label htmlFor={fieldName} className="text-sm font-medium">
          {title || fieldName}
          {schema.required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      </div>
      
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      
      {renderField()}
      
      {error && (
        <div className="flex items-center gap-1 text-red-500">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">{error.message}</span>
        </div>
      )}
    </div>
  );
};

const SchemaFormRenderer = ({ 
  schema, 
  defaultValues = {}, 
  onSubmit,
  onValidationChange,
  className = "",
  showPreview = false,
  title
}) => {
  const [isPreviewMode, setIsPreviewMode] = useState(showPreview);
  const [formData, setFormData] = useState({});

  // Convert JSON Schema to Zod schema
  const zodSchema = useMemo(() => {
    try {
      return convertJSONSchemaToZod(schema);
    } catch (error) {
      platformSDK.logger.error('Failed to convert JSON Schema to Zod', error);
      return z.object({});
    }
  }, [schema]);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    watch,
    setValue,
    reset,
    getValues
  } = useForm({
    resolver: zodResolver(zodSchema),
    defaultValues,
    mode: 'onChange'
  });

  const watchedValues = watch();

  useEffect(() => {
    const subscription = watch((data) => {
      setFormData(data);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  useEffect(() => {
    onValidationChange?.(isValid, errors);
  }, [isValid, errors, onValidationChange]);

  const onFormSubmit = (data) => {
    try {
      onSubmit?.(data);
      toast.success('Form submitted successfully');
      platformSDK.logger.info('Form submitted', { schema: schema.title, data });
    } catch (error) {
      toast.error('Form submission failed');
      platformSDK.logger.error('Form submission failed', error);
    }
  };

  const handleReset = () => {
    reset(defaultValues);
    toast.info('Form reset to default values');
  };

  const renderFormFields = () => {
    if (!schema.properties) {
      return (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No form fields defined in schema
          </AlertDescription>
        </Alert>
      );
    }

    // Group fields by sections if defined
    if (schema.sections) {
      return (
        <Tabs defaultValue={schema.sections[0]?.id} className="w-full">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${schema.sections.length}, 1fr)` }}>
            {schema.sections.map((section) => (
              <TabsTrigger key={section.id} value={section.id}>
                {section.title}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {schema.sections.map((section) => (
            <TabsContent key={section.id} value={section.id} className="space-y-6">
              {section.description && (
                <p className="text-sm text-muted-foreground">{section.description}</p>
              )}
              
              <div className="grid gap-6">
                {section.fields.map((fieldName) => {
                  const fieldSchema = schema.properties[fieldName];
                  if (!fieldSchema) return null;
                  
                  return (
                    <FieldRenderer
                      key={fieldName}
                      schema={fieldSchema}
                      fieldName={fieldName}
                      control={control}
                      errors={errors}
                      watch={watch}
                      setValue={setValue}
                    />
                  );
                })}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      );
    }

    // Regular form without sections
    return (
      <div className="grid gap-6">
        {Object.entries(schema.properties).map(([fieldName, fieldSchema]) => (
          <FieldRenderer
            key={fieldName}
            schema={fieldSchema}
            fieldName={fieldName}
            control={control}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />
        ))}
      </div>
    );
  };

  const renderPreview = () => (
    <Card>
      <CardHeader>
        <CardTitle>Form Data Preview</CardTitle>
        <CardDescription>Current form values in JSON format</CardDescription>
      </CardHeader>
      <CardContent>
        <pre className="bg-muted p-4 rounded-md text-sm overflow-auto max-h-96">
          {JSON.stringify(formData, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );

  if (!schema) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No schema provided for form rendering
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {title || schema.title || 'Dynamic Form'}
          </h2>
          {schema.description && (
            <p className="text-muted-foreground mt-1">{schema.description}</p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
          >
            {isPreviewMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {isPreviewMode ? 'Hide Preview' : 'Show Preview'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className={isPreviewMode ? "lg:col-span-8" : "lg:col-span-12"}>
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                {renderFormFields()}
                
                <Separator />
                
                {/* Form Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={isValid ? "default" : "secondary"}>
                      {isValid ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Valid
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Invalid
                        </>
                      )}
                    </Badge>
                    
                    {isDirty && (
                      <Badge variant="outline">
                        Modified
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={handleReset}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                    
                    <Button type="submit" disabled={!isValid}>
                      <Save className="h-4 w-4 mr-2" />
                      Submit
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        {isPreviewMode && (
          <div className="lg:col-span-4">
            {renderPreview()}
          </div>
        )}
      </div>

      {/* Error Summary */}
      {Object.keys(errors).length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please fix the following errors:
            <ul className="list-disc list-inside mt-2">
              {Object.entries(errors).map(([field, error]) => (
                <li key={field}>
                  <strong>{schema.properties?.[field]?.title || field}:</strong> {error.message}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default SchemaFormRenderer;